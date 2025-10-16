import os
import sys
import logging
import numpy as np
import psycopg2
from pymongo import MongoClient
from datetime import datetime, timedelta, timezone

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

MONGO_CONNECTION_STRING = os.getenv('MONGO_CONNECTION_STRING')
MONGO_DATABASE_NAME = os.getenv('MONGO_DATABASE_NAME')
MONGO_PREDICTIONS_COLLECTION = "channel_predictions"
POSTGRES_CONNECTION_STRING = os.getenv('POSTGRES_CONNECTION_STRING')
ACCURACY_PERIOD_DAYS = 7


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


def main():
    """
    Main workflow to calculate and store forecasting accuracy metrics for the past week.
    """
    logger.info("Starting Forecasting Accuracy Calculation Workflow...")

    if not all([MONGO_CONNECTION_STRING, MONGO_DATABASE_NAME, POSTGRES_CONNECTION_STRING]):
        logger.fatal("One or more required environment variables are not set. Exiting.")
        sys.exit(1)

    mongo_client = None
    pg_conn = None
    evaluated_count = 0
    active_channel_ids = []

    try:
        logger.info("Connecting to databases...")
        mongo_client = MongoClient(MONGO_CONNECTION_STRING)
        mongo_db = mongo_client[MONGO_DATABASE_NAME]
        predictions_collection = mongo_db[MONGO_PREDICTIONS_COLLECTION]
        
        pg_conn = psycopg2.connect(POSTGRES_CONNECTION_STRING)
        pg_cursor = pg_conn.cursor()
        logger.info("Database connections established successfully.")

        end_date = datetime.now(timezone.utc)
        start_date = end_date - timedelta(days=ACCURACY_PERIOD_DAYS)
        logger.info(f"Calculating accuracy for the period: {start_date.isoformat()} to {end_date.isoformat()}")

        pg_cursor.execute("""
            SELECT DISTINCT channel_id FROM channel_metrics
            WHERE time >= %s AND time < %s;
        """, (start_date, end_date))
        active_channel_ids = [row[0] for row in pg_cursor.fetchall()]
        
        if not active_channel_ids:
            logger.info("No channels with recent metrics found in PostgreSQL. Workflow finished.")
            return

        logger.info(f"Found {len(active_channel_ids)} active channel(s) with metrics in the last week.")

        for channel_id in active_channel_ids:
            try:
                latest_prediction_doc = predictions_collection.find_one(
                    {"channel_id": channel_id},
                    sort=[("generated_at", -1)]  
                )

                if not latest_prediction_doc:
                    logger.warning(f"Skipping {channel_id}: No prediction document found in MongoDB.")
                    continue

                past_predictions = []
                for p in latest_prediction_doc.get("predictions", []):
                    try:
                        # Handle different date formats from MongoDB
                        date_str = p["date"]
                        if date_str.endswith("Z"):
                            # Format: "2025-10-16T02:08:06.933105Z"
                            pred_datetime = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
                        elif "T" in date_str and not date_str.endswith("+00:00"):
                            # Format: "2025-10-16T02:08:06.933105"
                            pred_datetime = datetime.fromisoformat(date_str + "+00:00")
                        else:
                            # Other ISO formats
                            pred_datetime = datetime.fromisoformat(date_str)
                        
                        if start_date <= pred_datetime < end_date:
                            past_predictions.append(p)
                    except (ValueError, KeyError) as e:
                        logger.warning(f"Could not parse date from prediction: {p.get('date', 'N/A')} - {e}")
                        continue
                if not past_predictions:
                    logger.warning(f"Skipping {channel_id}: The latest forecast document has no predictions for the target week.")
                    continue

                sql_query = """
                SELECT DATE(time), AVG(subscriber_count)::bigint, AVG(view_count)::bigint
                FROM channel_metrics
                WHERE channel_id = %s AND time >= %s AND time < %s
                GROUP BY DATE(time) ORDER BY DATE(time);
                """
                pg_cursor.execute(sql_query, (channel_id, start_date, end_date))
                actual_data_rows = pg_cursor.fetchall()
                
                actuals_map = {row[0]: {"subs": row[1], "views": row[2]} for row in actual_data_rows}
                actual_subs, pred_subs, actual_views, pred_views = [], [], [], []

                for pred in past_predictions:
                    try:
                        # Handle different date formats from MongoDB
                        date_str = pred["date"]
                        if date_str.endswith("Z"):
                            pred_datetime = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
                        elif "T" in date_str and not date_str.endswith("+00:00"):
                            pred_datetime = datetime.fromisoformat(date_str + "+00:00")
                        else:
                            pred_datetime = datetime.fromisoformat(date_str)
                        
                        pred_date = pred_datetime.date()
                        
                        if pred_date in actuals_map:
                            actual_subs.append(actuals_map[pred_date]["subs"])
                            pred_subs.append(pred["predicted_subscriber_count"])
                            actual_views.append(actuals_map[pred_date]["views"])
                            pred_views.append(pred["predicted_view_count"])
                    except (ValueError, KeyError) as e:
                        logger.warning(f"Could not process prediction date {pred.get('date', 'N/A')}: {e}")
                        continue
                
                if not actual_subs:
                    logger.warning(f"Skipping {channel_id}: Could not align any actual data with predictions.")
                    continue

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

                predictions_collection.update_one({"_id": latest_prediction_doc["_id"]}, update_payload)
                logger.info(f"✅ Successfully calculated and updated accuracy for channel: {channel_id}")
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
        logger.info("--- Workflow Summary ---")
        logger.info(f"Successfully evaluated {evaluated_count} out of {len(active_channel_ids)} active channels.")
        logger.info("Forecasting Accuracy Calculation Workflow COMPLETED.")

if __name__ == "__main__":
    main()