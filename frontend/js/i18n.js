class I18n {
  constructor() {
    this.currentLanguage = localStorage.getItem('krishi_lang') || 'en';
    this.translations = {};
    this.init();
  }

  async init() {
    await this.loadTranslations(this.currentLanguage);
    this.applyTranslations();
    this.setupSelect();
  }

  async loadTranslations(lang) {
    try {
      const response = await fetch(`translations/${lang}.json`);
      if (!response.ok) throw new Error('Translation not found');
      this.translations = await response.json();
    } catch (e) {
      console.error('Failed to load translations for', lang, e);
    }
  }

  applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (this.translations[key]) {
        el.textContent = this.translations[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (this.translations[key]) {
        el.placeholder = this.translations[key];
      }
    });
  }

  setupSelect() {
    const select = document.getElementById('lang-select');
    if (!select) return;

    select.value = this.currentLanguage;
    select.addEventListener('change', async (e) => {
      const newLang = e.target.value;
      localStorage.setItem('krishi_lang', newLang);
      this.currentLanguage = newLang;
      await this.loadTranslations(newLang);
      this.applyTranslations();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new I18n();
});
