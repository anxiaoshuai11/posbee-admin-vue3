export default {
    namespaced: true,
    state: {
        contacts: [],
        newMessage: null,
        currContact: null
    },
    getters: {},
    mutations: {
        SET_NEW_MESSAGE(state, newMessage) {
            state.newMessage = newMessage;
        },
        UPDATE_CONTACTS(state, contacts) {
            state.contacts = contacts;
        },
        UPDATE_CURR_CONTACT(state, currContact) {
            state.currContact = currContact;
        }
    },
    actions: {}
};
