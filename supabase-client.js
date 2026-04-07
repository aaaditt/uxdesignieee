// ============================================
// SUPABASE CLIENT INITIALIZATION
// ============================================

const SUPABASE_URL = 'https://aizkvfqrnrowxyncxvmo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFpemt2ZnFybnJvd3h5bmN4dm1vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NjY1NjIsImV4cCI6MjA5MTE0MjU2Mn0.2mHtK-excG5aOIsI7ZVmAT_Lrsfuuk5jBpf5oleKmHw';

// Initialize the Supabase client
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Export for use in other files
window.supabase = supabaseClient;
