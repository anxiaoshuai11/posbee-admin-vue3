export default {
    namespaced: true,
    state: {
      modal:'list'
    },
    getters: {},
    mutations: {
      UPDATE_Modal(state, modal) {
        state.modal=modal
      }
    },
  }
