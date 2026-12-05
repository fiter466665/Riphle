// XP System Professional Enhancements
// نظام XP محسن بميزات احترافية متقدمة

class XPSystem {
  constructor() {
    this.levels = this.initializeLevels();
    this.achievements = this.initializeAchievements();
    this.quests = this.initializeQuests();
    this.seasons = this.initializeSeasons();
    this.leaderboard = new LeaderboardSystem();
    this.analytics = new XPAnalytics();
    this.gamification = new GamificationEngine();
    this.notifications = new XPNotificationSystem();
    this.cache = new XPCache();
  }

  // تهيئة المستويات المحسنة
  initializeLevels() {
    return [
      {
        level: 1, name: '🌱 المبتدئ', xp: 0, disc: 0,
        badge: '🌱', perks: [],
        rewards: { coins: 0, title: 'المبتدئ' },
        requirements: { purchases: 0, days: 0 }
      },
      {
        level: 2, name: '📗 المتعلم', xp: 150, disc: 5,
        badge: '📗', perks: ['خصم 5%', 'أولوية دعم'],
        rewards: { coins: 100, title: 'المتعلم', badge: '🎓' },
        requirements: { purchases: 1, days: 3 }
      },
      {
        level: 3, name: '📘 المتقدم', xp: 400, disc: 8,
        badge: '📘', perks: ['خصم 8%', 'أولوية دعم', 'شحن مجاني'],
        rewards: { coins: 250, title: 'المتقدم', badge: '🚀' },
        requirements: { purchases: 3, days: 7 }
      },
      {
        level: 4, name: '🥉 المحترف', xp: 800, disc: 12,
        badge: '🥉', perks: ['خصم 12%', 'أولوية دعم', 'شحن مجاني', 'عودة مجانية'],
        rewards: { coins: 500, title: 'المحترف', badge: '💼' },
        requirements: { purchases: 5, days: 14 }
      },
      {
        level: 5, name: '🥈 الخبير', xp: 1300, disc: 15,
        badge: '🥈', perks: ['خصم 15%', 'وصول مبكر', 'دعم VIP', 'هدايا شهرية'],
        rewards: { coins: 1000, title: 'الخبير', badge: '🎯' },
        requirements: { purchases: 8, days: 21 }
      },
      {
        level: 6, name: '🥇 النخبة', xp: 2000, disc: 18,
        badge: '🥇', perks: ['خصم 18%', 'وصول مبكر', 'دعم VIP', 'استشارات مجانية'],
        rewards: { coins: 2000, title: 'النخبة', badge: '👑' },
        requirements: { purchases: 12, days: 30 }
      },
      {
        level: 7, name: '💎 الأسطورة', xp: 3000, disc: 22,
        badge: '💎', perks: ['خصم 22%', 'منتجات حصرية', 'دعم 24/7', 'أولوية في الخصومات'],
        rewards: { coins: 5000, title: 'الأسطورة', badge: '💎' },
        requirements: { purchases: 20, days: 45 }
      },
      {
        level: 8, name: '👑 الملك', xp: 4500, disc: 25,
        badge: '👑', perks: ['خصم 25%', 'منتجات حصرية', 'مدير حساب شخصي', 'مكافآت VIP'],
        rewards: { coins: 10000, title: 'الملك', badge: '👑' },
        requirements: { purchases: 30, days: 60 }
      },
      {
        level: 9, name: '🌟 الأسطوري', xp: 6500, disc: 28,
        badge: '🌟', perks: ['خصم 28%', 'منتجات محدودة', 'مدير حساب شخصي', 'مكافآت ذهبية'],
        rewards: { coins: 25000, title: 'الأسطوري', badge: '🌟' },
        requirements: { purchases: 50, days: 90 }
      },
      {
        level: 10, name: '⚡ الخارق', xp: 10000, disc: 30,
        badge: '⚡', perks: ['خصم 30%', 'منتجات محدودة', 'مدير حساب شخصي', 'مكافآت بلاك كارد'],
        rewards: { coins: 50000, title: 'الخارق', badge: '⚡' },
        requirements: { purchases: 75, days: 120 }
      }
    ];
  }

  // نظام الإنجازات
  initializeAchievements() {
    return [
      {
        id: 'first_purchase',
        name: 'أول مشترية',
        description: 'أكمل أول عملية شراء',
        icon: '🛍️',
        xp: 50,
        coins: 25,
        condition: (stats) => stats.purchaseCount >= 1
      },
      {
        id: 'daily_streak_7',
        name: 'السلسلة الأسبوعية',
        description: 'ادخل 7 أيام متتالية',
        icon: '🔥',
        xp: 200,
        coins: 100,
        condition: (stats) => stats.streak >= 7
      },
      {
        id: 'big_spender',
        name: 'المنفق الكبير',
        description: 'أنفق أكثر من 1000 دولار',
        icon: '💰',
        xp: 500,
        coins: 250,
        condition: (stats) => stats.totalSpent >= 1000
      },
      {
        id: 'loyal_customer',
        name: 'العميل المخلص',
        description: '100 يوم من التسجيل',
        icon: '💝',
        xp: 1000,
        coins: 500,
        condition: (stats) => stats.daysSinceJoin >= 100
      },
      {
        id: 'referral_master',
        name: 'خبير الإحالات',
        description: 'أحل 10 أصدقاء',
        icon: '🤝',
        xp: 300,
        coins: 150,
        condition: (stats) => stats.referrals >= 10
      },
      {
        id: 'speed_demon',
        name: 'السرعة الخارقة',
        description: 'أكمل 5 مشتريات في أسبوع واحد',
        icon: '⚡',
        xp: 150,
        coins: 75,
        condition: (stats) => stats.weeklyPurchases >= 5
      }
    ];
  }

  // نظام المهام اليومية والأسبوعية
  initializeQuests() {
    return {
      daily: [
        {
          id: 'daily_login',
          name: 'تسجيل الدخول اليومي',
          description: 'ادخل إلى حسابك اليوم',
          xp: 10,
          coins: 5,
          progress: 1,
          maxProgress: 1
        },
        {
          id: 'daily_purchase',
          name: 'المشترية اليومية',
          description: 'أكمل عملية شراء اليوم',
          xp: 25,
          coins: 15,
          progress: 0,
          maxProgress: 1
        },
        {
          id: 'daily_review',
          name: 'التقييم اليومي',
          description: 'اكتب تقييماً لمنتج',
          xp: 15,
          coins: 10,
          progress: 0,
          maxProgress: 1
        }
      ],
      weekly: [
        {
          id: 'weekly_spend',
          name: 'الإنفاق الأسبوعي',
          description: 'أنفق 100 دولار هذا الأسبوع',
          xp: 100,
          coins: 50,
          progress: 0,
          maxProgress: 100
        },
        {
          id: 'weekly_purchases',
          name: 'المشتريات الأسبوعية',
          description: 'أكمل 3 مشتريات',
          xp: 75,
          coins: 40,
          progress: 0,
          maxProgress: 3
        },
        {
          id: 'weekly_referrals',
          name: 'الإحالات الأسبوعية',
          description: 'أحل صديقاً واحداً',
          xp: 50,
          coins: 25,
          progress: 0,
          maxProgress: 1
        }
      ]
    };
  }

  // نظام المواسم
  initializeSeasons() {
    return [
      {
        id: 'spring_2025',
        name: 'ربيع 2025',
        startDate: '2025-03-01',
        endDate: '2025-05-31',
        theme: 'زهور ونمو',
        multiplier: 1.5,
        specialRewards: ['زهور ذهبية', 'بذور نادرة']
      },
      {
        id: 'summer_2025',
        name: 'صيف 2025',
        startDate: '2025-06-01',
        endDate: '2025-08-31',
        theme: 'شمس وحرارة',
        multiplier: 2.0,
        specialRewards: ['شارة شمسية', 'مكافآت صيفية']
      }
    ];
  }

  // حساب XP المحسن
  calculateXP(stats, action) {
    let baseXP = 0;
    let multiplier = 1;

    // XP الأساسي حسب الفعل
    switch(action.type) {
      case 'purchase':
        baseXP = 50 + Math.floor(action.amount / 10) * 5;
        break;
      case 'daily_login':
        baseXP = 10 + Math.min(stats.streak, 10) * 2;
        break;
      case 'referral':
        baseXP = 100;
        break;
      case 'review':
        baseXP = 15;
        break;
      case 'social_share':
        baseXP = 20;
        break;
    }

    // مضاعفات الموسم
    const currentSeason = this.getCurrentSeason();
    if (currentSeason) {
      multiplier *= currentSeason.multiplier;
    }

    // مضاعفات المستوى
    const level = this.getLevel(stats.xp);
    multiplier *= (1 + level.level * 0.1);

    // مضاعفات الإنجازات
    if (stats.achievements) {
      multiplier *= (1 + stats.achievements.length * 0.05);
    }

    return Math.floor(baseXP * multiplier);
  }

  // الحصول على المستوى الحالي
  getLevel(xp) {
    for (let i = this.levels.length - 1; i >= 0; i--) {
      if (xp >= this.levels[i].xp) {
        return this.levels[i];
      }
    }
    return this.levels[0];
  }

  // الحصول على الموسم الحالي
  getCurrentSeason() {
    const now = new Date();
    return this.seasons.find(season => {
      const start = new Date(season.startDate);
      const end = new Date(season.endDate);
      return now >= start && now <= end;
    });
  }

  // التحقق من الإنجازات
  checkAchievements(stats) {
    const newAchievements = [];
    this.achievements.forEach(achievement => {
      if (!stats.unlockedAchievements?.includes(achievement.id) &&
          achievement.condition(stats)) {
        newAchievements.push(achievement);
      }
    });
    return newAchievements;
  }

  // تحديث المهام
  updateQuests(stats, action) {
    const updatedQuests = { ...stats.quests };

    // تحديث المهام اليومية
    if (action.type === 'login' && !stats.dailyQuestsCompleted?.includes('daily_login')) {
      updatedQuests.daily = updatedQuests.daily || [...this.quests.daily];
      const loginQuest = updatedQuests.daily.find(q => q.id === 'daily_login');
      if (loginQuest) {
        loginQuest.progress = 1;
      }
    }

    if (action.type === 'purchase') {
      // تحديث مهمة المشترية اليومية
      const purchaseQuest = updatedQuests.daily?.find(q => q.id === 'daily_purchase');
      if (purchaseQuest && purchaseQuest.progress < purchaseQuest.maxProgress) {
        purchaseQuest.progress += 1;
      }

      // تحديث المهام الأسبوعية
      const weeklySpend = updatedQuests.weekly?.find(q => q.id === 'weekly_spend');
      if (weeklySpend) {
        weeklySpend.progress = Math.min(weeklySpend.maxProgress,
          (weeklySpend.progress || 0) + action.amount);
      }

      const weeklyPurchases = updatedQuests.weekly?.find(q => q.id === 'weekly_purchases');
      if (weeklyPurchases && weeklyPurchases.progress < weeklyPurchases.maxProgress) {
        weeklyPurchases.progress += 1;
      }
    }

    return updatedQuests;
  }

  // حفظ البيانات
  async saveUserData(userId, data) {
    try {
      // حفظ في التخزين المؤقت أولاً
      await this.cache.set(`xp_${userId}`, data);

      // حفظ في Firebase إذا كان متوفراً
      if (window.fb_saveUserXPData) {
        await window.fb_saveUserXPData(userId, data);
      }

      // حفظ في localStorage كخيار احتياطي
      try {
        NxStore.setItem(`xp_user_${userId}`, JSON.stringify(data));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }

      // تحديث التصنيف
      await this.leaderboard.updateLeaderboard(userId, data);

      // حفظ التحليلات
      this.analytics.trackEvent('xp_data_saved', { userId, xp: data.xp });

    } catch (error) {
      console.error('Error saving XP data:', error);
    }
  }

  // تحميل البيانات
  async loadUserData(userId) {
    try {
      let data = null;

      // محاولة التحميل من Firebase أولاً
      if (window.fb_loadUserXPData) {
        data = await window.fb_loadUserXPData(userId);
        if (data) {
        }
      }

      // إذا لم يكن موجوداً في Firebase، جرب localStorage
      if (!data) {
        try {
          const stored = NxStore.getItem(`xp_user_${userId}`);
          if (stored) {
            data = JSON.parse(stored);
          }
        } catch (e) {
          console.warn('LocalStorage load failed:', e);
        }
      }

      // إذا لم يكن موجوداً في أي مكان، استخدم البيانات الافتراضية
      if (!data) {
        data = this.getDefaultStats();
      }

      // حفظ في التخزين المؤقت
      await this.cache.set(`xp_${userId}`, data);

      return data;
    } catch (error) {
      console.error('Error loading XP data:', error);
      return this.getDefaultStats();
    }
  }

  // البيانات الافتراضية
  getDefaultStats() {
    return {
      xp: 0,
      level: 1,
      coins: 0,
      totalSpent: 0,
      purchaseCount: 0,
      dailyCount: 0,
      streak: 0,
      lastDaily: null,
      achievements: [],
      quests: {
        daily: [...this.quests.daily],
        weekly: [...this.quests.weekly]
      },
      referrals: 0,
      joinDate: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };
  }

  // منح XP
  async awardXP(userId, action) {
    const stats = await this.loadUserData(userId);
    const earnedXP = this.calculateXP(stats, action);
    const earnedCoins = Math.floor(earnedXP / 10);

    stats.xp += earnedXP;
    stats.coins += earnedCoins;
    stats.lastActivity = new Date().toISOString();

    // تحديث الإحصائيات حسب الفعل
    switch(action.type) {
      case 'purchase':
        stats.purchaseCount += 1;
        stats.totalSpent += action.amount;
        break;
      case 'daily_login':
        stats.dailyCount += 1;
        stats.streak = action.streak;
        stats.lastDaily = new Date().toDateString();
        break;
      case 'referral':
        stats.referrals += 1;
        break;
    }

    // التحقق من الترقية
    const oldLevel = stats.level;
    const newLevel = this.getLevel(stats.xp);
    stats.level = newLevel.level;

    if (newLevel.level > oldLevel) {
      stats.xp += 25; // مكافأة الترقية
      stats.coins += newLevel.rewards.coins;
      this.notifications.showLevelUp(newLevel);

      // تتبع الترقية في التحليلات
      this.analytics.trackEvent('level_up', {
        userId,
        oldLevel,
        newLevel: newLevel.level,
        xp: stats.xp
      });
      this.analytics.updateLevelStats(newLevel.level);
    }

    // التحقق من الإنجازات الجديدة
    const newAchievements = this.checkAchievements(stats);
    newAchievements.forEach(achievement => {
      stats.achievements.push(achievement.id);
      stats.xp += achievement.xp;
      stats.coins += achievement.coins;
      this.notifications.showAchievement(achievement);

      // تتبع الإنجاز في التحليلات
      this.analytics.trackEvent('achievement_unlocked', {
        userId,
        achievementId: achievement.id,
        xp: achievement.xp,
        coins: achievement.coins
      });
      this.analytics.updateAchievementStats(achievement.id);
    });

    // تحديث المهام
    stats.quests = this.updateQuests(stats, action);

    await this.saveUserData(userId, stats);

    // تتبع النشاط العام
    this.analytics.trackEvent('xp_awarded', {
      userId,
      actionType: action.type,
      earnedXP,
      earnedCoins,
      totalXP: stats.xp,
      level: stats.level
    });

    // إشعار للمستخدم
    this.notifications.showXP(earnedXP, earnedCoins, action.type);

    return { earnedXP, earnedCoins, newLevel: newLevel.level, newAchievements };
  }
}

// نظام التصنيف
class LeaderboardSystem {
  constructor() {
    this.cache = new Map();
    this.leaderboardData = [];
  }

  async updateLeaderboard(userId, stats) {
    try {
      // تحديث البيانات المحلية
      const userEntry = this.leaderboardData.find(entry => entry.userId === userId);

      if (userEntry) {
        userEntry.xp = stats.xp;
        userEntry.level = stats.level;
        userEntry.lastUpdate = new Date().toISOString();
      } else {
        this.leaderboardData.push({
          userId,
          xp: stats.xp,
          level: stats.level,
          name: stats.name || 'مستخدم',
          lastUpdate: new Date().toISOString()
        });
      }

      // ترتيب التصنيف
      this.leaderboardData.sort((a, b) => b.xp - a.xp);

      // حفظ أفضل 100 في Firebase
      if (window.fb_saveLeaderboard) {
        const top100 = this.leaderboardData.slice(0, 100);
        await window.fb_saveLeaderboard(top100);
      }

      // حفظ في التخزين المؤقت
      this.cache.set('global', this.leaderboardData.slice(0, 100));

    } catch (error) {
      console.error('Error updating leaderboard:', error);
    }
  }

  async getGlobalLeaderboard() {
    try {
      // محاولة التحميل من Firebase أولاً
      if (window.fb_loadLeaderboard && this.leaderboardData.length === 0) {
        this.leaderboardData = await window.fb_loadLeaderboard(100);
      }

      const cached = await this.cache.get('global');
      return cached || this.leaderboardData.slice(0, 100);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
      const cached = await this.cache.get('global');
      return cached || [];
    }
  }

  async getUserRank(userId) {
    try {
      const leaderboard = await this.getGlobalLeaderboard();
      const index = leaderboard.findIndex(entry => entry.userId === userId);
      return index >= 0 ? index + 1 : null;
    } catch (error) {
      console.error('Error getting user rank:', error);
      return null;
    }
  }

  // تحديث معلومات المستخدم في التصنيف
  async updateUserInfo(userId, userInfo) {
    const entry = this.leaderboardData.find(e => e.userId === userId);
    if (entry) {
      Object.assign(entry, userInfo);
      await this.updateLeaderboard(userId, entry);
    }
  }
}

// نظام التحليلات
class XPAnalytics {
  constructor() {
    this.events = [];
    this.stats = {
      totalEvents: 0,
      eventsByType: {},
      userActivity: {},
      levelDistribution: {},
      achievementStats: {}
    };
  }

  trackEvent(event, data) {
    const eventData = {
      event,
      data,
      timestamp: new Date().toISOString(),
      userId: data.userId || 'anonymous'
    };

    this.events.push(eventData);

    // تحديث الإحصائيات
    this.stats.totalEvents++;
    this.stats.eventsByType[event] = (this.stats.eventsByType[event] || 0) + 1;

    // إحصائيات خاصة بالمستخدم
    if (data.userId) {
      if (!this.stats.userActivity[data.userId]) {
        this.stats.userActivity[data.userId] = { events: 0, lastActivity: null };
      }
      this.stats.userActivity[data.userId].events++;
      this.stats.userActivity[data.userId].lastActivity = eventData.timestamp;
    }

    // إرسال للتحليلات إذا كان متوفراً
    if (window.gtag) {
      window.gtag('event', event, data);
    }

    // حفظ في Firebase كل 10 أحداث
    if (this.events.length % 10 === 0) {
      this.saveAnalytics();
    }
  }

  async saveAnalytics() {
    try {
      if (window.fb_saveXPAnalytics) {
        await window.fb_saveXPAnalytics(this.stats);
      }
    } catch (error) {
      console.error('Error saving analytics:', error);
    }
  }

  async loadAnalytics() {
    try {
      if (window.fb_loadXPAnalytics) {
        const data = await window.fb_loadXPAnalytics();
        if (data) {
          this.stats = { ...this.stats, ...data };
        }
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  }

  getStats() {
    return {
      ...this.stats,
      eventsByType: { ...this.stats.eventsByType },
      userActivity: { ...this.stats.userActivity },
      levelDistribution: { ...this.stats.levelDistribution },
      achievementStats: { ...this.stats.achievementStats }
    };
  }

  // تحديث إحصائيات المستويات
  updateLevelStats(level, count = 1) {
    this.stats.levelDistribution[level] = (this.stats.levelDistribution[level] || 0) + count;
  }

  // تحديث إحصائيات الإنجازات
  updateAchievementStats(achievementId, count = 1) {
    this.stats.achievementStats[achievementId] = (this.stats.achievementStats[achievementId] || 0) + count;
  }
}

// محرك الألعاب
class GamificationEngine {
  constructor() {
    this.animations = new AnimationEngine();
    this.soundEffects = new SoundSystem();
  }

  celebrate(action) {
    switch(action) {
      case 'level_up':
        this.animations.play('level_up');
        this.soundEffects.play('level_up');
        break;
      case 'achievement':
        this.animations.play('achievement');
        this.soundEffects.play('achievement');
        break;
      case 'daily_bonus':
        this.animations.play('daily_bonus');
        this.soundEffects.play('daily_bonus');
        break;
    }
  }
}

// نظام الإشعارات
class XPNotificationSystem {
  constructor() {
    this.queue = [];
    this.isPlaying = false;
  }

  showXP(xp, coins, type) {
    this.addToQueue({
      type: 'xp',
      xp,
      coins,
      actionType: type,
      icon: this.getIcon(type)
    });
    this.processQueue();
  }

  showLevelUp(level) {
    this.addToQueue({
      type: 'level_up',
      level: level.name,
      badge: level.badge,
      icon: '🎊'
    });
    this.processQueue();
  }

  showAchievement(achievement) {
    this.addToQueue({
      type: 'achievement',
      name: achievement.name,
      icon: achievement.icon,
      xp: achievement.xp
    });
    this.processQueue();
  }

  addToQueue(notification) {
    this.queue.push(notification);
  }

  async processQueue() {
    if (this.isPlaying || this.queue.length === 0) return;

    this.isPlaying = true;
    const notification = this.queue.shift();

    await this.displayNotification(notification);
    this.isPlaying = false;

    // معالجة الإشعار التالي
    setTimeout(() => this.processQueue(), 500);
  }

  async displayNotification(notification) {
    // إنشاء عنصر الإشعار
    const toast = document.createElement('div');
    toast.className = 'xp-notification-toast';
    toast.innerHTML = this.buildNotificationHTML(notification);

    document.body.appendChild(toast);

    // تشغيل الأنيميشن
    setTimeout(() => toast.classList.add('show'), 100);

    // إزالة الإشعار
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  buildNotificationHTML(notification) {
    switch(notification.type) {
      case 'xp':
        return `
          <div class="xp-notification">
            <div class="xp-notification-icon">${notification.icon}</div>
            <div class="xp-notification-content">
              <div class="xp-notification-title">+${notification.xp} XP</div>
              <div class="xp-notification-subtitle">+${notification.coins} عملات</div>
            </div>
          </div>
        `;
      case 'level_up':
        return `
          <div class="xp-notification level-up">
            <div class="xp-notification-icon">${notification.icon}</div>
            <div class="xp-notification-content">
              <div class="xp-notification-title">ترقية! ${notification.level}</div>
              <div class="xp-notification-subtitle">${notification.badge}</div>
            </div>
          </div>
        `;
      case 'achievement':
        return `
          <div class="xp-notification achievement">
            <div class="xp-notification-icon">${notification.icon}</div>
            <div class="xp-notification-content">
              <div class="xp-notification-title">إنجاز جديد!</div>
              <div class="xp-notification-subtitle">${notification.name}</div>
            </div>
          </div>
        `;
    }
  }

  getIcon(type) {
    const icons = {
      purchase: '🛍️',
      daily_login: '📅',
      referral: '🤝',
      review: '⭐',
      social_share: '📤'
    };
    return icons[type] || '🎁';
  }
}

// نظام التخزين المؤقت
class XPCache {
  constructor() {
    this.storage = new Map();
  }

  async set(key, value) {
    this.storage.set(key, {
      value,
      timestamp: Date.now()
    });

    // حفظ في localStorage كذلك
    try {
      NxStore.setItem(`xp_cache_${key}`, JSON.stringify({
        value,
        timestamp: Date.now()
      }));
    } catch (e) {
      console.warn('Cache storage failed:', e);
    }
  }

  async get(key) {
    // محاولة من الذاكرة أولاً
    let item = this.storage.get(key);

    // إذا لم يكن موجوداً، جرب localStorage
    if (!item) {
      try {
        const stored = NxStore.getItem(`xp_cache_${key}`);
        if (stored) {
          item = JSON.parse(stored);
          this.storage.set(key, item);
        }
      } catch (e) {
        console.warn('Cache retrieval failed:', e);
      }
    }

    // التحقق من الصلاحية (ساعة واحدة)
    if (item && Date.now() - item.timestamp < 3600000) {
      return item.value;
    }

    return null;
  }

  clear() {
    this.storage.clear();
    // مسح النسخة المخزَّنة عبر NxStore
    NxStore.keys('xp_cache_').forEach(key => {
      NxStore.removeItem(key);
    });
  }
}

// محرك الأنيميشن
class AnimationEngine {
  constructor() {
    this.animations = {
      level_up: this.levelUpAnimation,
      achievement: this.achievementAnimation,
      daily_bonus: this.dailyBonusAnimation
    };
  }

  play(animationName) {
    const animation = this.animations[animationName];
    if (animation) {
      animation.call(this);
    }
  }

  levelUpAnimation() {
    // أنيميشن الترقية
    this.createParticles('level-up');
    this.playSound('level_up');
  }

  achievementAnimation() {
    // أنيميشن الإنجاز
    this.createParticles('achievement');
    this.playSound('achievement');
  }

  dailyBonusAnimation() {
    // أنيميشن المكافأة اليومية
    this.createParticles('daily');
    this.playSound('daily_bonus');
  }

  createParticles(type) {
    // إنشاء جسيمات ملونة
    const colors = {
      'level-up': ['#f5c842', '#ffd700', '#e0a800'],
      'achievement': ['#a855f7', '#8b5cf6', '#7c3aed'],
      'daily': ['#38bdf8', '#0ea5e9', '#0284c7']
    };

    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        this.createParticle(colors[type]);
      }, i * 50);
    }
  }

  createParticle(colors) {
    const particle = document.createElement('div');
    particle.className = 'xp-particle';
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.left = Math.random() * 100 + 'vw';
    particle.style.animationDuration = (Math.random() * 2 + 1) + 's';

    document.body.appendChild(particle);

    setTimeout(() => particle.remove(), 3000);
  }

  playSound(soundName) {
    // تشغيل الأصوات إذا كان متوفراً
    if (window.Audio && this.soundEnabled) {
      // يمكن إضافة ملفات صوتية هنا
    }
  }
}

// نظام الأصوات
class SoundSystem {
  constructor() {
    this.enabled = true;
    this.sounds = {};
  }

  play(soundName) {
    if (!this.enabled) return;

    // تشغيل الأصوات
    // يمكن إضافة ملفات صوتية هنا
  }

  toggle() {
    this.enabled = !this.enabled;
  }
}

// إنشاء النظام العام
window.XPSystem = new XPSystem();

// دوال مساعدة للتكامل مع النظام القديم والجديد
window.xpAwardPurchase = async function(amount) {
  const user = window.getUser && window.getUser();
  if (!user) {
    console.warn('No user logged in for XP award');
    return;
  }

  const userId = user.uid || user.email;
  if (!userId) {
    console.warn('No user ID available for XP award');
    return;
  }

  try {
    return await window.XPSystem.awardXP(userId, {
      type: 'purchase',
      amount: amount || 0
    });
  } catch (error) {
    console.error('Error awarding purchase XP:', error);
  }
};

window.xpGetDiscount = function() {
  const user = window.getUser && window.getUser();
  if (!user) return 0;

  const userId = user.uid || user.email;
  if (!userId) return 0;

  try {
    // محاولة الحصول من النظام الجديد
    if (window.XPSystem) {
      const cachedData = window.XPSystem.cache.storage.get(`xp_${userId}`);
      if (cachedData && cachedData.value) {
        return window.XPSystem.getLevel(cachedData.value.xp).disc || 0;
      }
    }
  } catch (error) {
    console.warn('Error getting discount from new system:', error);
  }

  return 0;
};

// تحديث الدوال للاستخدام الجديد
window.claimDaily = async function() {
  const user = window.getUser && window.getUser();
  if (!user) {
    // إعادة توجيه لتسجيل الدخول
    if (window.openAccountModal) {
      window.openAccountModal();
    }
    return;
  }

  const userId = user.uid || user.email;
  if (!userId) return;

  try {
    const result = await window.XPSystem.awardXP(userId, {
      type: 'daily_login',
      streak: 1 // سيتم حساب السلسلة تلقائياً
    });

    // تحديث الواجهة إذا كانت متوفرة
    if (window.renderPage) {
      window.renderPage(user);
    }

    return result;
  } catch (error) {
    console.error('Error claiming daily XP:', error);
  }
};

// دالة لتحديث بيانات المستخدم عند تسجيل الدخول
window.xpOnUserLogin = async function(user) {
  if (!user || !window.XPSystem) return;

  const userId = user.uid || user.email;
  if (!userId) return;

  try {
    // تحميل بيانات المستخدم
    const userData = await window.XPSystem.loadUserData(userId);

    // تحديث معلومات المستخدم في التصنيف
    const userInfo = {
      name: user.displayName || user.name || 'مستخدم',
      email: user.email,
      photoURL: user.photoURL
    };

    await window.XPSystem.leaderboard.updateUserInfo(userId, userInfo);

    // تحديث التحليلات
    window.XPSystem.analytics.trackEvent('user_login', {
      userId,
      level: userData.level,
      xp: userData.xp
    });

  } catch (error) {
    console.error('Error initializing XP for user:', error);
  }
};

// دالة لتنظيف البيانات عند تسجيل الخروج
window.xpOnUserLogout = function() {
  if (window.XPSystem) {
    // تنظيف التخزين المؤقت
    window.XPSystem.cache.clear();

  }
};

// دالة للحصول على بيانات المستخدم الحالية
window.xpGetCurrentUserData = async function() {
  const user = window.getUser && window.getUser();
  if (!user || !window.XPSystem) return null;

  const userId = user.uid || user.email;
  if (!userId) return null;

  try {
    return await window.XPSystem.loadUserData(userId);
  } catch (error) {
    console.error('Error getting current user XP data:', error);
    return null;
  }
};

// دالة للحصول على التصنيف العام
window.xpGetLeaderboard = async function() {
  if (!window.XPSystem) return [];

  try {
    return await window.XPSystem.leaderboard.getGlobalLeaderboard();
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    return [];
  }
};

// دالة للحصول على مركز المستخدم في التصنيف
window.xpGetUserRank = async function() {
  const user = window.getUser && window.getUser();
  if (!user || !window.XPSystem) return null;

  const userId = user.uid || user.email;
  if (!userId) return null;

  try {
    return await window.XPSystem.leaderboard.getUserRank(userId);
  } catch (error) {
    console.error('Error getting user rank:', error);
    return null;
  }
};

// دالة لإعادة تحميل بيانات النظام
window.xpReloadSystem = async function() {
  if (!window.XPSystem) return;

  try {
    // إعادة تحميل التحليلات
    await window.XPSystem.analytics.loadAnalytics();

    // إعادة تحميل التصنيف
    await window.XPSystem.leaderboard.getGlobalLeaderboard();

  } catch (error) {
    console.error('Error reloading XP system:', error);
  }
};