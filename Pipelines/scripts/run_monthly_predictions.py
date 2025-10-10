import os
import sys
import logging
from datetime import datetime, timezone
import pandas as pd
from pymongo import MongoClient
import psycopg2
from prophet import Prophet
import warnings

# --- 1. Setup ---
# Suppress Prophet's informational messages for a cleaner log
logging.getLogger('prophet').setLevel(logging.WARNING)
warnings.filterwarnings("ignore", category=FutureWarning)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# --- 2. Configuration ---
MONGO_CONNECTION_STRING = os.getenv('MONGO_CONNECTION_STRING')
MONGO_DATABASE_NAME = os.getenv('MONGO_DATABASE_NAME')
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')
MONGO_PREDICTIONS_COLLECTION = 'channel_predictions'
MIN_DATA_POINTS = 30
FORECAST_PERIOD_DAYS = 60

# --- 3. Helper Functions ---

def get_eligible_channels(pg_conn) -> list:
    """Finds channel_ids with enough historical data for forecasting."""
    logger.info(f"Finding channels with at least {MIN_DATA_POINTS} data points...")
    eligible_channels = []
    try:
        with pg_conn.cursor() as cur:
            cur.execute(f"""
                SELECT channel_id
                FROM channel_metrics
                GROUP BY channel_id
                HAVING COUNT(*) >= {MIN_DATA_POINTS};
            """)
            results = cur.fetchall()
            eligible_channels = [row[0] for row in results]
    except Exception as e:
        logger.error(f"Failed to fetch eligible channels: {e}")
    logger.info(f"Found {len(eligible_channels)} eligible channels for forecasting.")
    return eligible_channels

def fetch_channel_data(pg_conn, channel_id: str) -> pd.DataFrame:
    """Fetches and prepares time-series data for a specific channel."""
    query = "SELECT time, subscriber_count, view_count FROM channel_metrics WHERE channel_id = %s ORDER BY time;"
    df = pd.read_sql(query, pg_conn, params=(channel_id,))
    df['time'] = pd.to_datetime(df['time'])
    df['time'] = df['time'].dt.tz_localize(None)
    df = df.set_index('time').asfreq('D', method='ffill').reset_index()
    
    return df

def run_prophet_forecast(df: pd.DataFrame, metric_column: str) -> pd.DataFrame:
    """Trains a Prophet model and returns a 60-day forecast."""
    # Prepare dataframe for Prophet
    prophet_df = df[['time', metric_column]].rename(columns={'time': 'ds', metric_column: 'y'})
    
    # Instantiate and fit the model
    model = Prophet(daily_seasonality=True, weekly_seasonality=True, yearly_seasonality=False)
    model.fit(prophet_df)
    
    # Make future dataframe and predict
    future = model.make_future_dataframe(periods=FORECAST_PERIOD_DAYS)
    forecast = model.predict(future)
    
    # Return only the forecast period, not the historical fit
    return forecast.tail(FORECAST_PERIOD_DAYS)

def log_run_status_to_db(db, status: str, message: str):
    """Logs the final status of the workflow run to a MongoDB collection."""
    try:
        history_collection = db['workflow_history']
        history_collection.insert_one({
            "workflow_name": "monthly_prediction_pipeline",
            "run_timestamp_utc": datetime.now(timezone.utc),
            "status": status, "message": message
        })
        logger.info("Successfully logged run status to the database.")
    except Exception as e:
        logger.error(f"Could not log run status to database. Error: {e}")

# --- 4. Main Execution Logic ---

def main():
    logger.info("🚀 Starting Monthly Prediction Workflow...")
    
    pg_conn = None
    mongo_client = None
    
    try:
        # Establish connections
        pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        db = mongo_client[MONGO_DATABASE_NAME]
        predictions_collection = db[MONGO_PREDICTIONS_COLLECTION]
        
        # Get channels that are ready for forecasting
        eligible_channels = get_eligible_channels(pg_conn)
        if not eligible_channels:
            log_run_status_to_db(db, "SUCCESS", "No channels had enough data for forecasting.")
            return

        processed_count = 0
        for channel_id in eligible_channels:
            try:
                logger.info(f"--- Processing channel: {channel_id} ---")
                
                # Fetch data
                channel_df = fetch_channel_data(pg_conn, channel_id)
                if channel_df.empty:
                    logger.warning(f"No data returned for channel {channel_id}. Skipping.")
                    continue
                
                # Run forecasts for both metrics
                logger.info(f"Forecasting subscriber count...")
                sub_forecast = run_prophet_forecast(channel_df, 'subscriber_count')
                
                logger.info(f"Forecasting view count...")
                view_forecast = run_prophet_forecast(channel_df, 'view_count')
                
                # Combine predictions into the required format
                predictions_list = []
                for i in range(len(sub_forecast)):
                    pred_date = sub_forecast.iloc[i]['ds'].to_pydatetime().isoformat()
                    predictions_list.append({
                        "date": pred_date,
                        "predicted_subscriber_count": max(0, int(sub_forecast.iloc[i]['yhat'])),
                        "predicted_view_count": max(0, int(view_forecast.iloc[i]['yhat']))
                    })
                
                # Create the final document to be inserted
                prediction_doc = {
                    "channel_id": channel_id,
                    "forecast_period_days": FORECAST_PERIOD_DAYS,
                    "generated_at": datetime.now(timezone.utc).isoformat(),
                    "model_type": "Prophet",
                    "model_params": { # Default Prophet params, can be expanded later
                        "daily_seasonality": True,
                        "weekly_seasonality": True,
                        "yearly_seasonality": False
                    },
                    "predictions": predictions_list
                }
                
                # Use update_one with upsert to either insert new or replace old predictions
                predictions_collection.update_one(
                    {"channel_id": channel_id},
                    {"$set": prediction_doc},
                    upsert=True
                )
                logger.info(f"Successfully stored predictions for channel {channel_id}.")
                processed_count += 1

            except Exception as e:
                logger.error(f"Failed to process channel {channel_id}. Error: {e}")
                continue # Move to the next channel

        log_run_status_to_db(db, "SUCCESS", f"Processed and stored predictions for {processed_count} of {len(eligible_channels)} eligible channels.")

    except Exception as e:
        logger.fatal(f"A fatal error occurred during the prediction workflow: {e}")
        # Try to log the failure if the DB connection was established
        if 'db' in locals():
            log_run_status_to_db(db, "FAILURE", f"Workflow failed with a fatal error: {e}")
        sys.exit(1)
        
    finally:
        if pg_conn:
            pg_conn.close()
        if mongo_client:
            mongo_client.close()
        logger.info("✅ Monthly Prediction Workflow COMPLETED.")

if __name__ == "__main__":
    main()