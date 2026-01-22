import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useUiStore = defineStore('ui', () => {
    // State
    const sidebarOpen = ref(false);
    const darkMode = ref(false);
    const isLoading = ref(false);
    const toast = ref<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

    // Initialize dark mode from system preference or localStorage
    function initDarkMode() {
        const stored = localStorage.getItem('darkMode');
        if (stored !== null) {
            darkMode.value = stored === 'true';
        } else {
            darkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        applyDarkMode();
    }

    function applyDarkMode() {
        if (darkMode.value) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }

    // Actions
    function toggleSidebar() {
        sidebarOpen.value = !sidebarOpen.value;
    }

    function closeSidebar() {
        sidebarOpen.value = false;
    }

    function toggleDarkMode() {
        darkMode.value = !darkMode.value;
        localStorage.setItem('darkMode', String(darkMode.value));
        applyDarkMode();
    }

    function setLoading(value: boolean) {
        isLoading.value = value;
    }

    function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
        toast.value = { message, type };
        setTimeout(() => {
            toast.value = null;
        }, 3000);
    }

    function hideToast() {
        toast.value = null;
    }

    // Initialize on store creation
    initDarkMode();

    return {
        // State
        sidebarOpen,
        darkMode,
        isLoading,
        toast,
        // Actions
        toggleSidebar,
        closeSidebar,
        toggleDarkMode,
        setLoading,
        showToast,
        hideToast,
    };
});
