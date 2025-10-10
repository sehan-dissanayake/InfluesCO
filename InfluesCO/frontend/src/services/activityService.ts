import api from './api';

export interface ActivityLogData {
  action_type: string;
  action_data: Record<string, any>;
}

export class ActivityService {
  /**
   * Log a user activity
   */
  static async logActivity(actionType: string, actionData: Record<string, any> = {}): Promise<void> {
    try {
      await api.post('/activity/log', {
        action_type: actionType,
        action_data: actionData,
      });
    } catch (error) {
      // Don't throw errors for logging failures to avoid breaking main functionality
      console.warn('Failed to log activity:', error);
    }
  }

  /**
   * Log search performed activity
   */
  static async logSearchPerformed(searchName: string, resultsCount: number, strategy: string): Promise<void> {
    await this.logActivity('search_performed', {
      search_name: searchName,
      results_count: resultsCount,
      strategy: strategy,
    });
  }

  /**
   * Log influencer viewed activity
   */
  static async logInfluencerViewed(channelId: string, channelTitle: string): Promise<void> {
    await this.logActivity('influencer_viewed', {
      channel_id: channelId,
      channel_title: channelTitle,
    });
  }

  /**
   * Log influencer saved activity
   */
  static async logInfluencerSaved(channelId: string, channelTitle: string, subscriberCount: number): Promise<void> {
    await this.logActivity('influencer_saved', {
      channel_id: channelId,
      channel_title: channelTitle,
      subscriber_count: subscriberCount,
    });
  }

  /**
   * Log influencer unsaved activity
   */
  static async logInfluencerUnsaved(channelId: string, channelTitle: string): Promise<void> {
    await this.logActivity('influencer_unsaved', {
      channel_id: channelId,
      channel_title: channelTitle,
    });
  }

  /**
   * Log campaign created activity
   */
  static async logCampaignCreated(searchName: string, resultsCount: number, strategy: string): Promise<void> {
    await this.logActivity('campaign_created', {
      search_name: searchName,
      results_count: resultsCount,
      strategy: strategy,
    });
  }

  /**
   * Log campaign rerun activity
   */
  static async logCampaignRerun(searchName: string, resultsCount: number): Promise<void> {
    await this.logActivity('campaign_rerun', {
      search_name: searchName,
      results_count: resultsCount,
    });
  }

  /**
   * Log subscription changed activity
   */
  static async logSubscriptionChanged(planType: string, amount: number): Promise<void> {
    await this.logActivity('subscription_changed', {
      plan_type: planType,
      amount: amount,
    });
  }

  /**
   * Log profile updated activity
   */
  static async logProfileUpdated(field: string): Promise<void> {
    await this.logActivity('profile_updated', {
      field: field,
    });
  }

  /**
   * Log login activity
   */
  static async logLogin(method: string = 'email'): Promise<void> {
    await this.logActivity('login', {
      method: method,
    });
  }

  /**
   * Log logout activity
   */
  static async logLogout(): Promise<void> {
    await this.logActivity('logout', {});
  }
}
