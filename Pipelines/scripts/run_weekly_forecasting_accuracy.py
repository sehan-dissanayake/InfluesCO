import os
import sys
import logging
import numpy as np
import psycopg2
from pymongo import MongoClient
from datetime import datetime, timedelta, timezone

# --- Setup Logging ---
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# --- Environment Variables & Constants ---
MONGO_CONNECTION_STRING = os.getenv('MONGO_CONNECTION_STRING')
MONGO_DATABASE_NAME = os.getenv('MONGO_DATABASE_NAME')
MONGO_PREDICTIONS_COLLECTION = "channel_predictions"
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')
ACCURACY_PERIOD_DAYS = 7

# --- Metric Calculation Functions ---

def calculate_mape(y_true, y_pred):
    """Calculates Mean Absolute Percentage Error, avoiding division-by-zero errors."""
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    non_zero_mask = y_true != 0
    if not np.any(non_zero_mask):
        return 0.0
    return np.mean(np.abs((y_true[non_zero_mask] - y_pred[non_zero_mask]) / y_true[non_zero_mask])) * 100

def calculate_mae(y_true, y_pred):
    """Calculates Mean Absolute Error."""
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    return np.mean(np.abs(y_true - y_pred))

# --- Main Workflow ---

def main():
    """
    Main workflow to calculate and store forecasting accuracy metrics.
    """
    logger.info("🚀 Starting Forecasting Accuracy Calculation Workflow...")

    # --- Validate Environment Variables ---
    if not all([MONGO_CONNECTION_STRING, MONGO_DATABASE_NAME, POSTGRES_CONNECTION_STRING]):
        logger.fatal("One or more required environment variables are not set. Exiting.")
        sys.exit(1)

    mongo_client = None
    pg_conn = None
    evaluated_count = 0

    try:
        # --- Establish Database Connections ---
        logger.info("Connecting to databases...")
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        mongo_db = mongo_client[MONGO_DATABASE_NAME]
        predictions_collection = mongo_db[MONGO_PREDICTIONS_COLLECTION]
        
        pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
        pg_cursor = pg_conn.cursor()
        logger.info("✅ Database connections established successfully.")

        # --- Define Evaluation Period ---
        end_date = datetime.now(timezone.utc)
        start_date = end_date - timedelta(days=ACCURACY_PERIOD_DAYS)

        # --- Identify Channels for Evaluation ---
        query_filter = {
            "generated_at": {"$lte": start_date.isoformat()},
            "accuracy_calculated_at": {"$exists": False}
        }
        channels_to_evaluate = list(predictions_collection.find(query_filter))
        
        if not channels_to_evaluate:
            logger.info("No new channel predictions to evaluate. Workflow finished.")
            return

        logger.info(f"Found {len(channels_to_evaluate)} channel(s) to evaluate for accuracy.")

        for prediction_doc in channels_to_evaluate:
            channel_id = prediction_doc.get("channel_id", "N/A")
            try:
                # 1. Extract predictions from MongoDB document for the target period
                past_predictions = [
                    p for p in prediction_doc["predictions"]
                    if start_date <= datetime.fromisoformat(p["date"].replace("Z", "+00:00")) < end_date
                ]
                if not past_predictions:
                    logger.warning(f"Skipping {channel_id}: No predictions found in the last {ACCURACY_PERIOD_DAYS} days.")
                    continue

                # 2. Fetch actual data from PostgreSQL
                sql_query = """
                SELECT DATE(timestamp), AVG(subscriber_count)::bigint, AVG(view_count)::bigint
                FROM channel_metrics
                WHERE channel_id2 = %s AND timestamp >= %s AND timestamp < %s
                GROUP BY DATE(timestamp) ORDER BY DATE(timestamp);
                """
                pg_cursor.execute(sql_query, (channel_id, start_date, end_date))
                actual_data_rows = pg_cursor.fetchall()
                if not actual_data_rows:
                    logger.warning(f"Skipping {channel_id}: No actual metrics found in PostgreSQL for the period.")
                    continue

                # 3. Align data by date for accurate comparison
                actuals_map = {row[0]: {"subs": row[1], "views": row[2]} for row in actual_data_rows}
                actual_subs, pred_subs = [], []
                actual_views, pred_views = [], []

                for pred in past_predictions:
                    pred_date = datetime.fromisoformat(pred["date"].replace("Z", "+00:00")).date()
                    if pred_date in actuals_map:
                        actual_subs.append(actuals_map[pred_date]["subs"])
                        pred_subs.append(pred["predicted_subscriber_count"])
                        actual_views.append(actuals_map[pred_date]["views"])
                        pred_views.append(pred["predicted_view_count"])
                
                if not actual_subs:
                    logger.warning(f"Skipping {channel_id}: Could not align any actual data with predictions.")
                    continue

                # 4. Calculate accuracy metrics
                update_payload = {
                    "$set": {
                        "accuracy_calculated_at": datetime.now(timezone.utc).isoformat(),
                        "accuracy_period_days": ACCURACY_PERIOD_DAYS,
                        "subscriber_mape": calculate_mape(actual_subs, pred_subs),
                        "subscriber_mae": calculate_mae(actual_subs, pred_subs),
                        "view_mape": calculate_mape(actual_views, pred_views),
                        "view_mae": calculate_mae(actual_views, pred_views)
                    }
                }

                # 5. Update the MongoDB document
                predictions_collection.update_one({"_id": prediction_doc["_id"]}, update_payload)
                logger.info(f"✅ Successfully processed and updated accuracy for channel: {channel_id}")
                evaluated_count += 1

            except Exception as e:
                logger.error(f"Failed to process channel {channel_id}: {e}", exc_info=True)

    except Exception as e:
        logger.fatal(f"A fatal error occurred in the accuracy workflow: {e}", exc_info=True)
        sys.exit(1)
        
    finally:
        if pg_conn:
            pg_conn.close()
        if mongo_client:
            mongo_client.close()
        logger.info(f"--- Workflow Summary ---")
        logger.info(f"Successfully evaluated {evaluated_count} out of {len(channels_to_evaluate) if 'channels_to_evaluate' in locals() else 0} channels.")
        logger.info("Forecasting Accuracy Calculation Workflow COMPLETED.")

if __name__ == "__main__":
    main()