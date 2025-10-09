import os
import sys
import pandas as pd
import numpy as np
import logging
from datetime import datetime, timedelta
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from pymongo import MongoClient
from statsmodels.tsa.statespace.sarimax import SARIMAX
import warnings

warnings.filterwarnings('ignore')

# Setup logging with UTF-8 encoding for Windows
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('predictions.log', encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

# Load environment variables from backend/.env
# Get the project root directory
project_root = Path(__file__).parent.parent
env_path = project_root / 'backend' / '.env'

if env_path.exists():
    load_dotenv(env_path)
    logger.info(f"Loaded environment variables from: {env_path}")
else:
    logger.error(f"Environment file not found at: {env_path}")
    sys.exit(1)

# Database configurations
POSTGRES_URI = os.getenv('POSTGRES_URI')
MONGODB_URL = os.getenv('MONGODB_URL')
DATABASE_NAME = os.getenv('DATABASE_NAME')

# Validate environment variables
if not POSTGRES_URI:
    logger.error("POSTGRES_URI not found in environment variables")
    sys.exit(1)
if not MONGODB_URL:
    logger.error("MONGODB_URL not found in environment variables")
    sys.exit(1)
if not DATABASE_NAME:
    logger.error("DATABASE_NAME not found in environment variables")
    sys.exit(1)

class ChannelPredictionPipeline:
    """Pipeline for generating channel metric predictions using SARIMA models."""
    
    def __init__(self):
        """Initialize database connections."""
        try:
            # PostgreSQL connection
            self.pg_engine = create_engine(POSTGRES_URI)
            logger.info("Connected to PostgreSQL (Neon)")
            
            # MongoDB connection
            self.mongo_client = MongoClient(MONGODB_URL)
            self.mongo_db = self.mongo_client[DATABASE_NAME]
            self.predictions_collection = self.mongo_db['channel_predictions']
            logger.info("Connected to MongoDB")
            
        except Exception as e:
            logger.error(f"Database connection error: {e}")
            raise
    
    def fetch_channel_data(self):
        """Fetch time series data from PostgreSQL."""
        logger.info("Fetching channel data from PostgreSQL...")
        
        query = """
        SELECT 
            time::date as date,
            channel_id,
            view_count,
            subscriber_count,
            video_count
        FROM public.channel_metrics
        ORDER BY channel_id, date
        """
        
        try:
            df = pd.read_sql(query, self.pg_engine)
            df['date'] = pd.to_datetime(df['date'])
            logger.info(f"Fetched {len(df)} records for {df['channel_id'].nunique()} channels")
            return df
        except Exception as e:
            logger.error(f"Error fetching data: {e}")
            raise
    
    def prepare_channel_data(self, channel_id, dataframe, full_dates_range, metric_column):
        """
        Prepares time series data for a given channel ID and metric.

        Args:
            channel_id (str): The ID of the channel.
            dataframe (pd.DataFrame): The input DataFrame containing channel metrics.
            full_dates_range (pd.DatetimeIndex): A complete range of dates.
            metric_column (str): The metric column name ('subscriber_count' or 'view_count').

        Returns:
            pd.Series: A time series of the specified metric for the channel.
        """
        channel_data = dataframe[dataframe['channel_id'] == channel_id].copy()

        # Create a MultiIndex with all combinations of the channel ID and full dates
        all_combinations = pd.MultiIndex.from_product(
            [[channel_id], full_dates_range],
            names=['channel_id', 'date']
        ).to_frame(index=False)

        # Merge with the channel data to include all dates
        channel_data_full = all_combinations.merge(
            channel_data, on=['channel_id', 'date'], how='left'
        )

        channel_data_full = channel_data_full.sort_values('date')

        # Forward fill missing values
        channel_data_full[['view_count', 'subscriber_count', 'video_count']] = (
            channel_data_full[['view_count', 'subscriber_count', 'video_count']].ffill()
        )

        series = channel_data_full.set_index('date')[metric_column]

        return series

    def fit_sarima_model(self, series, order=(1, 0, 1), seasonal_order=(1, 1, 1, 7)):
        """
        Fits a SARIMA model to a time series.

        Args:
            series (pd.Series): The time series data.
            order (tuple): The (p, d, q) order of the model.
            seasonal_order (tuple): The (P, D, Q, S) seasonal order of the model.

        Returns:
            statsmodels.tsa.statespace.sarimax.SARIMAXResults or None: 
            The fitted model results if successful, None otherwise.
        """
        try:
            model = SARIMAX(series, order=order, seasonal_order=seasonal_order)
            model_fit = model.fit(disp=False)
            return model_fit
        except Exception as e:
            logger.warning(f"Error fitting SARIMA model: {e}")
            return None

    def generate_sarima_forecast(self, model_fit, forecast_steps):
        """
        Generates forecast using a fitted SARIMA model.

        Args:
            model_fit: The fitted SARIMA model results.
            forecast_steps (int): The number of steps to forecast.

        Returns:
            pd.Series: The forecasted values.
        """
        if model_fit is None:
            return None
        try:
            forecast = model_fit.forecast(steps=forecast_steps)
            return forecast
        except Exception as e:
            logger.warning(f"Error generating forecast: {e}")
            return None

    def predict_for_channel(self, channel_id, dataframe, full_dates_range, forecast_steps=60):
        """
        Generate predictions for both subscriber_count and view_count for a single channel.

        Args:
            channel_id (str): The channel ID.
            dataframe (pd.DataFrame): The full dataset.
            full_dates_range (pd.DatetimeIndex): Complete date range.
            forecast_steps (int): Number of days to forecast (default: 60).

        Returns:
            dict: Prediction results or None if failed.
        """
        try:
            # Prepare data for subscriber count
            subscriber_series = self.prepare_channel_data(
                channel_id, dataframe, full_dates_range, 'subscriber_count'
            )
            
            # Prepare data for view count
            view_series = self.prepare_channel_data(
                channel_id, dataframe, full_dates_range, 'view_count'
            )

            # Check for sufficient data
            if (len(subscriber_series.dropna()) < 15 or len(view_series.dropna()) < 15):
                logger.warning(f"Insufficient data for channel {channel_id}")
                return None

            # Log transform
            subscriber_series_log = np.log(subscriber_series.replace(0, np.nan))
            view_series_log = np.log(view_series.replace(0, np.nan))

            # Fit SARIMA models
            subscriber_model = self.fit_sarima_model(subscriber_series_log)
            view_model = self.fit_sarima_model(view_series_log)

            if subscriber_model is None or view_model is None:
                logger.warning(f"Could not fit models for channel {channel_id}")
                return None

            # Generate forecasts
            subscriber_forecast_log = self.generate_sarima_forecast(
                subscriber_model, forecast_steps
            )
            view_forecast_log = self.generate_sarima_forecast(
                view_model, forecast_steps
            )

            if subscriber_forecast_log is None or view_forecast_log is None:
                logger.warning(f"Could not generate forecasts for channel {channel_id}")
                return None

            # Convert back from log scale
            subscriber_forecast = np.exp(subscriber_forecast_log)
            view_forecast = np.exp(view_forecast_log)

            # Get the last date from the series
            last_date = subscriber_series.index[-1]
            
            # Create future dates
            future_dates = pd.date_range(
                start=last_date + timedelta(days=1),
                periods=forecast_steps,
                freq='D'
            )

            # Prepare predictions array
            predictions = []
            for date, sub_count, view_count in zip(
                future_dates, 
                subscriber_forecast, 
                view_forecast
            ):
                predictions.append({
                    'date': date.isoformat(),
                    'predicted_subscriber_count': int(round(sub_count)),
                    'predicted_view_count': int(round(view_count))
                })

            return {
                'channel_id': channel_id,
                'predictions': predictions,
                'generated_at': datetime.utcnow().isoformat(),
                'forecast_period_days': forecast_steps,
                'model_type': 'SARIMA',
                'model_params': {
                    'order': (1, 0, 1),
                    'seasonal_order': (1, 1, 1, 7)
                }
            }

        except Exception as e:
            logger.error(f"Error predicting for channel {channel_id}: {e}")
            return None

    def save_predictions_to_mongodb(self, prediction_doc):
        """
        Save or update predictions in MongoDB.

        Args:
            prediction_doc (dict): The prediction document to save.
        """
        try:
            # Upsert: update if exists, insert if not
            self.predictions_collection.update_one(
                {'channel_id': prediction_doc['channel_id']},
                {'$set': prediction_doc},
                upsert=True
            )
            logger.info(f"Saved predictions for channel {prediction_doc['channel_id']}")
        except Exception as e:
            logger.error(f"Error saving to MongoDB: {e}")

    def run_prediction_pipeline(self, forecast_steps=60):
        """
        Main pipeline to generate predictions for all channels.

        Args:
            forecast_steps (int): Number of days to forecast (default: 60).
        """
        logger.info("=" * 80)
        logger.info("Starting Channel Prediction Pipeline")
        logger.info("=" * 80)
        
        try:
            # Fetch data
            df = self.fetch_channel_data()
            
            # Get unique channels and date range
            unique_channels = df['channel_id'].unique()
            full_dates_range = pd.date_range(
                start=df['date'].min(), 
                end=df['date'].max()
            )
            
            logger.info(f"Processing {len(unique_channels)} channels")
            logger.info(f"Date range: {full_dates_range[0]} to {full_dates_range[-1]}")
            logger.info(f"Forecast period: {forecast_steps} days")
            
            successful = 0
            failed = 0
            
            # Process each channel
            for i, channel_id in enumerate(unique_channels, 1):
                logger.info(f"\n[{i}/{len(unique_channels)}] Processing: {channel_id}")
                
                prediction_doc = self.predict_for_channel(
                    channel_id, df, full_dates_range, forecast_steps
                )
                
                if prediction_doc:
                    self.save_predictions_to_mongodb(prediction_doc)
                    successful += 1
                else:
                    failed += 1
                    logger.warning(f"Failed to generate predictions for {channel_id}")
            
            # Summary
            logger.info("\n" + "=" * 80)
            logger.info("Pipeline Execution Summary")
            logger.info("=" * 80)
            logger.info(f"Total channels: {len(unique_channels)}")
            logger.info(f"Successful: {successful}")
            logger.info(f"Failed: {failed}")
            logger.info(f"Success rate: {(successful/len(unique_channels)*100):.2f}%")
            logger.info("=" * 80)
            
        except Exception as e:
            logger.error(f"Pipeline execution failed: {e}")
            raise
        finally:
            self.close_connections()
    
    def close_connections(self):
        """Close database connections."""
        try:
            self.pg_engine.dispose()
            self.mongo_client.close()
            logger.info("Database connections closed")
        except Exception as e:
            logger.error(f"Error closing connections: {e}")


def main():
    """Main execution function."""
    try:
        pipeline = ChannelPredictionPipeline()
        pipeline.run_prediction_pipeline(forecast_steps=60)
        logger.info("\nPrediction pipeline completed successfully!")
    except Exception as e:
        logger.error(f"\nPipeline failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()