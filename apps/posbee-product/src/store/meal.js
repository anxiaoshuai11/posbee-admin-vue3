import { defineStore } from 'pinia'

export const useMealStore = defineStore('meal', {
    state: () => ({
        activeSelectId: null
    }),
    getters: {},
    actions: {
        setActiveSelectId(activeSelectId) {
            this.activeSelectId = activeSelectId
        }
    },
    persist: {
        key: 'fronteats-meal',
        storage: localStorage
    }
})
