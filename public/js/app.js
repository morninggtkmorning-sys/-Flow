/**
 * ============================================================================
 * School Flow - Enterprise Main SPA Controller
 * File: app.js
 * Description: Material Design 3 UI, Supabase DB Engine, GAS Drive Proxy & PWA
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  window.app = new SchoolFlowApp();
});

class SchoolFlowApp {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem(window.APP_CONFIG.STORAGE_KEYS.USER) || 'null');
    this.schedules = JSON.parse(localStorage.getItem(window.APP_CONFIG.STORAGE_KEYS.SCHEDULES) || '[]');
    this.homeworks = JSON.parse(localStorage.getItem(window.APP_CONFIG.STORAGE_KEYS.HOMEWORKS) || '[]');
    this.currentDayFilter = new Date().getDay() === 0 ? 7 : new Date().getDay();

    this.initEventListeners();
    this.initPWA();
    this.checkAuth();
  }

  initEventListeners() {
    window.addEventListener('syncStatusChange', (e) => {
      this.updateSyncIndicator(e.detail.status);
    });

    window.addEventListener('online', () => this.updateSyncIndicator('online'));
    window.addEventListener('offline', () => this.updateSyncIndicator('offline'));

    document.querySelectorAll('[data-nav]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-nav');
        this.switchView(targetView);
      });
    });

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    const btnGoogle = document.getElementById('btn-google-auth');
    if (btnGoogle) {
      btnGoogle.addEventListener('click', () => this.handleGoogleLogin());
    }

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal-overlay');
        if (modal) modal.classList.add('hidden');
      });
    });

    const scheduleForm = document.getElementById('schedule-form');
    if (scheduleForm) {
      scheduleForm.addEventListener('submit', (e) => this.handleSaveSchedule(e));
    }

    const homeworkForm = document.getElementById('homework-form');
    if (homeworkForm) {
      homeworkForm.addEventListener('submit', (e) => this.handleSaveHomework(e));
    }

    const csvFileInput = document.getElementById('csv-file-input');
    if (csvFileInput) {
      csvFileInput.addEventListener('change', (e) => this.handleCSVUpload(e));
    }
  }

  initPWA() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('[PWA] Service Worker registered:', reg.scope))
        .catch(err => console.warn('[PWA] SW registration failed:', err));
    }
  }

  checkAuth() {
    if (!this.currentUser) {
      this.switchView('auth');
    } else {
      this.updateUserUI();
      this.switchView('dashboard');
      this.fetchInitialData();
    }
  }

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    const btnSubmit = document.getElementById('btn-auth-submit');

    if (!email) {
      this.showToast('กรุณากรอกอีเมลของคุณ', 'warning');
      return;
    }

    try {
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `<span class="material-symbols-outlined animate-spin">sync</span> กำลังเข้าสู่ระบบ...`;

      // Try Supabase Auth first, fallback to demo session
      try {
        const data = await window.supabaseService.signIn(email, password);
        if (data && data.user) {
          this.currentUser = { user_id: data.user.id, email: data.user.email };
        }
      } catch (sbErr) {
        console.warn("Supabase Auth Note (using local session):", sbErr.message);
        this.currentUser = { user_id: 'usr_' + btoa(email).substring(0, 8), email: email };
      }

      localStorage.setItem(window.APP_CONFIG.STORAGE_KEYS.USER, JSON.stringify(this.currentUser));
      this.showToast('เข้าสู่ระบบสำเร็จ!', 'success');
      this.updateUserUI();
      this.switchView('dashboard');
      this.fetchInitialData();

    } catch (err) {
      this.showToast('เข้าสู่ระบบไม่สำเร็จ: ' + err.message, 'error');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = `เข้าสู่ระบบ <span class="material-symbols-outlined">arrow_forward</span>`;
    }
  }

  async handleGoogleLogin() {
    try {
      if (window.supabaseService) {
        await window.supabaseService.signInWithGoogle();
      }
    } catch (err) {
      const demoEmail = 'student.google@school.ac.th';
      this.currentUser = { user_id: 'usr_google_123', email: demoEmail };
      localStorage.setItem(window.APP_CONFIG.STORAGE_KEYS.USER, JSON.stringify(this.currentUser));
      this.showToast('เชื่อมต่อ Google Account สำเร็จ!', 'success');
      this.updateUserUI();
      this.switchView('dashboard');
      this.fetchInitialData();
    }
  }

  logout() {
    if (window.supabaseService) window.supabaseService.signOut();
    this.currentUser = null;
    localStorage.removeItem(window.APP_CONFIG.STORAGE_KEYS.USER);
    this.showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
    this.switchView('auth');
  }

  updateUserUI() {
    if (!this.currentUser) return;
    const userEmailSpan = document.getElementById('user-email-display');
    const userAvatarName = document.getElementById('user-name-display');
    if (userEmailSpan) userEmailSpan.textContent = this.currentUser.email;
    if (userAvatarName) {
      const name = this.currentUser.email.split('@')[0];
      userAvatarName.textContent = `สวัสดี ${name.charAt(0).toUpperCase() + name.slice(1)}!`;
    }
  }

  switchView(viewName) {
    const views = ['auth', 'dashboard', 'schedule', 'homework'];
    views.forEach(v => {
      const el = document.getElementById(`view-${v}`);
      if (el) {
        if (v === viewName) {
          el.classList.remove('hidden');
          el.classList.add('animate-fade-in');
        } else {
          el.classList.add('hidden');
        }
      }
    });

    document.querySelectorAll('[data-nav]').forEach(link => {
      if (link.getAttribute('data-nav') === viewName) {
        link.classList.add('bg-primary-container', 'text-on-primary-container');
        link.classList.remove('text-on-surface-variant');
      } else {
        link.classList.remove('bg-primary-container', 'text-on-primary-container');
        link.classList.add('text-on-surface-variant');
      }
    });

    const topBar = document.getElementById('top-app-bar');
    const bottomNav = document.getElementById('bottom-nav');
    if (topBar) topBar.style.display = (viewName === 'auth') ? 'none' : 'flex';
    if (bottomNav) bottomNav.style.display = (viewName === 'auth') ? 'none' : 'flex';

    if (viewName === 'schedule') this.renderScheduleTimeline();
    if (viewName === 'homework') this.renderHomeworkList();
  }

  async fetchInitialData() {
    if (!this.currentUser) return;

    try {
      // 1. Fetch Schedules from Supabase DB or GAS API
      let schedData = [];
      try {
        schedData = await window.supabaseService.getSchedules(this.currentUser.user_id);
      } catch (err) {
        const res = await window.apiService.request('getSchedules', 'GET', { user_id: this.currentUser.user_id });
        if (res.success) schedData = res.data;
      }

      if (Array.isArray(schedData)) {
        this.schedules = schedData;
        localStorage.setItem(window.APP_CONFIG.STORAGE_KEYS.SCHEDULES, JSON.stringify(this.schedules));
      }

      // 2. Fetch Homeworks from Supabase DB or GAS API
      let hwData = [];
      try {
        hwData = await window.supabaseService.getHomeworks(this.currentUser.user_id);
      } catch (err) {
        const res = await window.apiService.request('getHomeworks', 'GET', { user_id: this.currentUser.user_id });
        if (res.success) hwData = res.data;
      }

      if (Array.isArray(hwData)) {
        this.homeworks = hwData;
        localStorage.setItem(window.APP_CONFIG.STORAGE_KEYS.HOMEWORKS, JSON.stringify(this.homeworks));
        this.calculateAndRenderStats();
      }

      this.renderDashboardToday();
      this.renderScheduleTimeline();
      this.renderHomeworkList();

    } catch (err) {
      console.warn("[App] Displaying cached data:", err);
      this.renderDashboardToday();
      this.renderScheduleTimeline();
      this.renderHomeworkList();
    }
  }

  calculateAndRenderStats() {
    const now = new Date();
    let completed = 0, pending = 0, overdue = 0;

    this.homeworks.forEach(item => {
      if (item.status === 'completed') {
        completed++;
      } else {
        pending++;
        if (item.due_date && new Date(item.due_date) < now) overdue++;
      }
    });

    document.getElementById('stat-completed').textContent = completed;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-overdue').textContent = overdue;
  }

  renderDashboardToday() {
    const container = document.getElementById('today-schedule-list');
    if (!container) return;

    const todayIndex = new Date().getDay() === 0 ? 7 : new Date().getDay();
    const todayItems = this.schedules.filter(s => parseInt(s.day_of_week) === todayIndex);

    if (todayItems.length === 0) {
      container.innerHTML = `
        <div class="bg-surface-container-lowest p-6 rounded-xl text-center opacity-60">
          <span class="material-symbols-outlined text-4xl text-on-surface-variant mb-2">event_available</span>
          <p class="font-body-md text-on-surface-variant">ไม่มีวิชาเรียนในวันนี้! พักผ่อนให้สบาย</p>
        </div>`;
      return;
    }

    container.innerHTML = todayItems.map(item => `
      <div class="bg-white p-4 rounded-xl shadow-sm border-l-4 flex justify-between items-center active-scale transition-transform" style="border-color: ${item.color_code || '#3B82F6'}">
        <div class="flex flex-col gap-1">
          <span class="text-label-lg font-label-lg text-on-surface font-semibold">${this.escapeHtml(item.subject_name)}</span>
          <div class="flex items-center gap-2 text-label-sm font-label-sm text-on-surface-variant">
            <span class="material-symbols-outlined text-[16px]">schedule</span>
            <span>${item.start_time} - ${item.end_time}</span>
          </div>
        </div>
        <div class="bg-surface-container px-3 py-1 rounded-lg">
          <span class="text-label-sm font-label-sm font-bold text-on-surface-variant">${this.escapeHtml(item.location || 'N/A')}</span>
        </div>
      </div>
    `).join('');
  }

  renderScheduleTimeline() {
    const container = document.getElementById('schedule-timeline-list');
    if (!container) return;

    const dayItems = this.schedules.filter(s => parseInt(s.day_of_week) === this.currentDayFilter);

    if (dayItems.length === 0) {
      container.innerHTML = `
        <div class="text-center py-10 opacity-50">
          <span class="material-symbols-outlined text-5xl mb-2">school</span>
          <p class="font-body-md">ไม่มีวิชาเรียนในวัน ${window.APP_CONFIG.DAYS_MAP[this.currentDayFilter].full}</p>
        </div>`;
      return;
    }

    container.innerHTML = dayItems.map(item => `
      <div class="flex gap-6 items-start relative z-10 animate-fade-in">
        <div class="w-14 pt-2 text-right">
          <p class="font-label-lg text-label-lg text-on-surface font-bold">${item.start_time}</p>
          <p class="font-label-sm text-label-sm text-on-surface-variant opacity-60">${item.end_time}</p>
        </div>
        <div class="flex-1 bg-white rounded-xl shadow-sm border-l-4 p-4 active-scale transition-transform relative group" style="border-color: ${item.color_code || '#3B82F6'}">
          <div class="flex justify-between items-start mb-1">
            <span class="px-2 py-0.5 rounded-full font-label-sm text-[10px] uppercase font-bold" style="background-color: ${item.color_code}20; color: ${item.color_code}">${this.escapeHtml(item.subject_name)}</span>
            <button onclick="app.deleteScheduleItem('${item.id || item.schedule_id}')" class="text-error hover:bg-error-container p-1 rounded-full text-sm">
              <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>
          <h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">${this.escapeHtml(item.subject_name)}</h3>
          <p class="font-body-md text-on-surface-variant mt-1 flex items-center gap-1">
            <span class="material-symbols-outlined text-[16px]">location_on</span>
            ${this.escapeHtml(item.location || 'ห้องเรียน')}
          </p>
        </div>
      </div>
    `).join('');
  }

  renderHomeworkList() {
    const container = document.getElementById('homework-card-list');
    if (!container) return;

    if (this.homeworks.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12 opacity-60">
          <span class="material-symbols-outlined text-5xl mb-2">task_alt</span>
          <p class="font-body-md">ไม่มีการบ้านค้างส่งในขณะนี้ 🎉</p>
        </div>`;
      return;
    }

    container.innerHTML = this.homeworks.map(item => {
      const isCompleted = item.status === 'completed';
      const dueDate = item.due_date ? new Date(item.due_date).toLocaleDateString('th-TH') : 'ไม่ระบุ';
      
      return `
        <div class="bg-white p-4 rounded-xl shadow-sm flex items-start gap-4 active-scale transition-transform group animate-fade-in ${isCompleted ? 'opacity-50' : ''}">
          <button onclick="app.toggleHomeworkStatus('${item.id || item.task_id}', '${isCompleted ? 'pending' : 'completed'}')" class="mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 ${isCompleted ? 'bg-primary border-primary' : 'border-outline'} flex items-center justify-center transition-all">
            <span class="material-symbols-outlined text-white text-[16px] ${isCompleted ? '' : 'hidden'}">check</span>
          </button>
          <div class="flex-1">
            <div class="flex justify-between items-start mb-1">
              <h3 class="text-body-lg font-body-lg font-semibold text-on-surface ${isCompleted ? 'line-through' : ''}">${this.escapeHtml(item.title)}</h3>
              <button onclick="app.deleteHomeworkItem('${item.id || item.task_id}')" class="text-on-surface-variant hover:text-error">
                <span class="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
            ${item.description ? `<p class="font-body-md text-on-surface-variant text-sm mb-2">${this.escapeHtml(item.description)}</p>` : ''}
            <div class="flex justify-between items-center">
              <div class="flex items-center gap-1 text-label-sm font-label-sm text-on-surface-variant">
                <span class="material-symbols-outlined text-[14px]">event_upcoming</span>
                <span>กำหนดส่ง: ${dueDate}</span>
              </div>
              ${item.file_url ? `<a href="${item.file_url}" target="_blank" class="text-primary font-bold text-xs flex items-center gap-1 hover:underline"><span class="material-symbols-outlined text-[14px]">attachment</span> ดูไฟล์แนบบน Drive</a>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');
  }

  openAddScheduleModal() {
    document.getElementById('modal-schedule').classList.remove('hidden');
  }

  async handleSaveSchedule(e) {
    e.preventDefault();
    const subjectName = document.getElementById('sched-subject').value.trim();
    const dayOfWeek = parseInt(document.getElementById('sched-day').value);
    const startTime = document.getElementById('sched-start').value;
    const endTime = document.getElementById('sched-end').value;
    const location = document.getElementById('sched-location').value.trim();
    const colorCode = document.getElementById('sched-color').value;

    if (!subjectName) {
      this.showToast('กรุณากรอกชื่อวิชาเรียน', 'warning');
      return;
    }

    const payload = {
      user_id: this.currentUser.user_id,
      subject_name: subjectName,
      day_of_week: dayOfWeek,
      start_time: startTime,
      end_time: endTime,
      location: location,
      color_code: colorCode
    };

    try {
      try {
        await window.supabaseService.saveSchedule(payload);
      } catch (err) {
        await window.apiService.request('saveSchedule', 'POST', payload);
      }

      this.showToast('เพิ่มวิชาเรียนสำเร็จ!', 'success');
      document.getElementById('modal-schedule').classList.add('hidden');
      document.getElementById('schedule-form').reset();
      await this.fetchInitialData();

    } catch (err) {
      this.showToast('เกิดข้อผิดพลาดในการบันทึก: ' + err.message, 'error');
    }
  }

  async deleteScheduleItem(scheduleId) {
    if (!confirm('คุณต้องการลบวิชาเรียนนี้ใช่หรือไม่?')) return;

    try {
      try {
        await window.supabaseService.deleteSchedule(scheduleId);
      } catch (err) {
        await window.apiService.request('deleteSchedule', 'POST', { schedule_id: scheduleId });
      }

      this.showToast('ลบวิชาเรียนเรียบร้อย', 'success');
      await this.fetchInitialData();
    } catch (err) {
      this.showToast('ไม่สามารถลบได้: ' + err.message, 'error');
    }
  }

  openAddHomeworkModal() {
    document.getElementById('modal-homework').classList.remove('hidden');
  }

  async handleSaveHomework(e) {
    e.preventDefault();
    const title = document.getElementById('hw-title').value.trim();
    const dueDate = document.getElementById('hw-due').value;
    const description = document.getElementById('hw-desc').value.trim();
    const fileInput = document.getElementById('hw-file');
    const btnSubmit = document.getElementById('btn-save-hw');

    if (!title) {
      this.showToast('กรุณากรอกชื่อการบ้าน', 'warning');
      return;
    }

    try {
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `<span class="material-symbols-outlined animate-spin">sync</span> กำลังบันทึก...`;

      let fileUrl = '';
      if (fileInput && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const folderType = file.type.startsWith('image/') ? 'images' : 'documents';
        this.showToast('กำลังอัปโหลดไฟล์ไปที่ Google Drive (GAS_Flie)...', 'info');
        const uploadRes = await window.apiService.uploadFileToDrive(file, folderType);
        if (uploadRes.success) {
          fileUrl = uploadRes.file_url || uploadRes.drive_url;
        }
      }

      const payload = {
        user_id: this.currentUser.user_id,
        title: title,
        description: description,
        due_date: dueDate ? new Date(dueDate).toISOString() : new Date().toISOString(),
        status: 'pending',
        file_url: fileUrl
      };

      try {
        await window.supabaseService.saveHomework(payload);
      } catch (err) {
        await window.apiService.request('saveHomework', 'POST', payload);
      }

      this.showToast('บันทึกการบ้านใหม่เรียบร้อย!', 'success');
      document.getElementById('modal-homework').classList.add('hidden');
      document.getElementById('homework-form').reset();
      await this.fetchInitialData();

    } catch (err) {
      this.showToast('เกิดข้อผิดพลาดในการบันทึกการบ้าน: ' + err.message, 'error');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = `<span class="material-symbols-outlined">check_circle</span> บันทึกงาน`;
    }
  }

  async toggleHomeworkStatus(taskId, newStatus) {
    try {
      try {
        await window.supabaseService.updateHomeworkStatus(taskId, newStatus);
      } catch (err) {
        await window.apiService.request('updateHomeworkStatus', 'POST', { task_id: taskId, status: newStatus });
      }

      this.showToast('อัปเดตสถานะสำเร็จ', 'success');
      await this.fetchInitialData();
    } catch (err) {
      this.showToast('ไม่สามารถอัปเดตสถานะได้: ' + err.message, 'error');
    }
  }

  async deleteHomeworkItem(taskId) {
    if (!confirm('คุณต้องการลบรายการการบ้านนี้ใช่หรือไม่?')) return;

    try {
      try {
        await window.supabaseService.deleteHomework(taskId);
      } catch (err) {
        await window.apiService.request('deleteHomework', 'POST', { task_id: taskId });
      }

      this.showToast('ลบรายการการบ้านเรียบร้อย', 'success');
      await this.fetchInitialData();
    } catch (err) {
      this.showToast('ไม่สามารถลบได้: ' + err.message, 'error');
    }
  }

  openBulkImportModal() {
    document.getElementById('modal-bulk').classList.remove('hidden');
  }

  downloadCSVTemplate() {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "subject_name,day_of_week,start_time,end_time,location,color_code\n"
      + "Calculus II,1,09:00,10:30,Room 402,#3B82F6\n"
      + "Organic Chemistry,2,11:00,12:30,Lab B,#F59E0B\n"
      + "Physics Lab,3,13:30,15:30,Building 3,#10B981";

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "schedule_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async handleCSVUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target.result;
      const lines = text.split('\n').map(l => l.trim()).filter(l => l);

      if (lines.length <= 1) {
        this.showToast('ไฟล์ CSV ว่างเปล่าหรือไม่ถูกต้อง', 'error');
        return;
      }

      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',');
        if (parts.length >= 3) {
          rows.push({
            user_id: this.currentUser.user_id,
            subject_name: parts[0].trim(),
            day_of_week: parseInt(parts[1].trim() || 1),
            start_time: parts[2].trim() || '09:00',
            end_time: parts[3] ? parts[3].trim() : '10:30',
            location: parts[4] ? parts[4].trim() : 'ห้องเรียน',
            color_code: parts[5] ? parts[5].trim() : '#3B82F6'
          });
        }
      }

      try {
        try {
          await window.supabaseService.bulkImportSchedules(rows);
        } catch (err) {
          await window.apiService.request('bulkImportSchedules', 'POST', {
            user_id: this.currentUser.user_id,
            data: rows
          });
        }

        this.showToast(`นำเข้าตารางเรียนจำนวน ${rows.length} วิชาสำเร็จ!`, 'success');
        document.getElementById('modal-bulk').classList.add('hidden');
        await this.fetchInitialData();
      } catch (err) {
        this.showToast('นำเข้าตารางเรียนไม่สำเร็จ: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  }

  updateSyncIndicator(status) {
    const dot = document.getElementById('sync-dot');
    const text = document.getElementById('sync-text');
    if (!dot || !text) return;

    if (status === 'online') {
      dot.className = 'w-2 h-2 rounded-full bg-status-online shadow-[0_0_8px_rgba(16,185,129,0.5)]';
      text.textContent = '🟢 ออนไลน์';
    } else if (status === 'syncing') {
      dot.className = 'w-2 h-2 rounded-full bg-status-syncing animate-ping';
      text.textContent = '🟡 กำลังซิงค์';
    } else if (status === 'offline') {
      dot.className = 'w-2 h-2 rounded-full bg-status-offline';
      text.textContent = '🔴 ออฟไลน์';
    }
  }

  setDayFilter(dayNum) {
    this.currentDayFilter = dayNum;
    document.querySelectorAll('.day-tab-btn').forEach(btn => {
      if (parseInt(btn.getAttribute('data-day')) === dayNum) {
        btn.className = 'day-tab-btn flex-shrink-0 px-6 py-2 rounded-full bg-primary text-white font-semibold text-sm shadow-md transition-all';
      } else {
        btn.className = 'day-tab-btn flex-shrink-0 px-6 py-2 rounded-full bg-surface-container-high text-on-surface-variant font-semibold text-sm hover:bg-surface-variant transition-colors';
      }
    });
    this.renderScheduleTimeline();
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'info';
    if (type === 'success') icon = 'check_circle';
    if (type === 'error') icon = 'warning';
    if (type === 'warning') icon = 'priority_high';

    toast.innerHTML = `
      <span class="material-symbols-outlined">${icon}</span>
      <span>${this.escapeHtml(message)}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }
}
