/**
 * ============================================================================
 * School Flow - Supabase PostgreSQL Client Service
 * File: supabaseService.js
 * Description: Supabase Auth & Database CRUD Operations Engine
 * ============================================================================
 */

class SupabaseService {
  constructor() {
    this.url = window.APP_CONFIG.SUPABASE_URL;
    this.key = window.APP_CONFIG.SUPABASE_ANON_KEY;
    // Instantiate Supabase client if SDK is loaded
    if (window.supabase) {
      this.client = window.supabase.createClient(this.url, this.key);
    }
  }

  /**
   * Register User with Email & Password
   */
  async signUp(email, password, fullName) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { full_name: fullName }
      }
    });
    if (error) throw error;
    return data;
  }

  /**
   * Login User with Email & Password
   */
  async signIn(email, password) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client.auth.signInWithPassword({
      email: email,
      password: password
    });
    if (error) throw error;
    return data;
  }

  /**
   * Sign in with Google OAuth
   */
  async signInWithGoogle() {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: 'google'
    });
    if (error) throw error;
    return data;
  }

  /**
   * Sign out User
   */
  async signOut() {
    if (!this.client) return;
    await this.client.auth.signOut();
  }

  /**
   * Fetch User Schedules
   */
  async getSchedules(userId) {
    if (!this.client) return [];
    const { data, error } = await this.client
      .from('schedules')
      .select('*')
      .eq('user_id', userId)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Save (Insert/Update) Schedule
   */
  async saveSchedule(scheduleData) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client
      .from('schedules')
      .upsert(scheduleData)
      .select();

    if (error) throw error;
    return data;
  }

  /**
   * Delete Schedule
   */
  async deleteSchedule(scheduleId) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { error } = await this.client
      .from('schedules')
      .delete()
      .eq('id', scheduleId);

    if (error) throw error;
    return true;
  }

  /**
   * Bulk Import Schedules
   */
  async bulkImportSchedules(rows) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client
      .from('schedules')
      .insert(rows)
      .select();

    if (error) throw error;
    return data;
  }

  /**
   * Fetch User Homeworks
   */
  async getHomeworks(userId) {
    if (!this.client) return [];
    const { data, error } = await this.client
      .from('homeworks')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Save Homework
   */
  async saveHomework(homeworkData) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client
      .from('homeworks')
      .upsert(homeworkData)
      .select();

    if (error) throw error;
    return data;
  }

  /**
   * Update Homework Status
   */
  async updateHomeworkStatus(homeworkId, status) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { data, error } = await this.client
      .from('homeworks')
      .update({ status: status })
      .eq('id', homeworkId)
      .select();

    if (error) throw error;
    return data;
  }

  /**
   * Delete Homework
   */
  async deleteHomework(homeworkId) {
    if (!this.client) throw new Error("Supabase client not initialized");
    const { error } = await this.client
      .from('homeworks')
      .delete()
      .eq('id', homeworkId);

    if (error) throw error;
    return true;
  }
}

window.supabaseService = new SupabaseService();
