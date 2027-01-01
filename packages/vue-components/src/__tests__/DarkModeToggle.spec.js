import { mount } from '@vue/test-utils';
import DarkModeToggle from '../DarkModeToggle.vue';

describe('DarkModeToggle', () => {
  beforeEach(() => {
    window.__MARKBIND_DARK_MODE__ = true;
    localStorage.clear();
    document.documentElement.removeAttribute('data-bs-theme');
    document.documentElement.removeAttribute('data-theme');
  });

  test('mirrors the resolved theme to data-theme for plugins such as Algolia DocSearch', async () => {
    const wrapper = mount(DarkModeToggle, { attachTo: document.body });

    // mounted() applies the system/stored theme
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe(wrapper.vm.resolvedTheme);
    expect(document.documentElement.getAttribute('data-theme'))
      .toBe(document.documentElement.getAttribute('data-bs-theme'));

    await wrapper.trigger('click');

    expect(document.documentElement.getAttribute('data-theme'))
      .toBe(document.documentElement.getAttribute('data-bs-theme'));
    expect(document.documentElement.getAttribute('data-theme')).toBe(wrapper.vm.resolvedTheme);

    wrapper.unmount();
  });
});
