<template>
    <!-- Need to add height inherit because Vue 2 don't support multiple root ele -->
    <div style="height: inherit">
        <div
            class="body-content-overlay"
            :class="{
        show:
          shallShowUserProfileSidebar ||
          shallShowActiveChatContactSidebar ||
          mqShallShowLeftSidebar,
      }"
            @click="
        mqShallShowLeftSidebar =
          shallShowActiveChatContactSidebar =
          shallShowUserProfileSidebar =
          false
      "
        />

        <!-- Main Area -->
        <section class="chat-app-window">
            <!-- Start Chat Logo -->
            <div v-if="!activeChat.contact" class="start-chat-area">
                <div class="mb-1 start-chat-icon">
                    <feather-icon icon="MessageSquareIcon" size="56"/>
                </div>
                <!--Start Conversation-->
                <h4 class="sidebar-toggle start-chat-text" @click="startConversation">
                    {{$t('startConversation')}}
                </h4>
            </div>

            <!-- Chat Content -->
            <div v-else class="active-chat">
                <!-- Chat Navbar -->
                <div class="chat-navbar">
                    <header class="chat-header">
                        <!-- Avatar & Name -->
                        <div class="d-flex align-items-center">
                            <!-- Toggle Icon -->
                            <div class="sidebar-toggle d-block d-lg-none mr-1">
                                <feather-icon
                                    icon="MenuIcon"
                                    class="cursor-pointer"
                                    size="21"
                                    @click="mqShallShowLeftSidebar = true"
                                />
                            </div>

                            <b-avatar
                                size="36"
                                :src="activeChat.contact.avatar"
                                class="mr-1 cursor-pointer badge-minimal"
                                variant="light-primary"
                            />
                            <h6 class="mb-0">
                                {{ activeChat.contact.username }}
                            </h6>
                        </div>

                        <!-- Contact Actions -->
                        <div class="d-flex align-items-center">
                            <!-- <feather-icon
                              icon="PhoneCallIcon"
                              size="17"
                              class="cursor-pointer d-sm-block d-none mr-1"
                            />
                            <feather-icon
                              icon="VideoIcon"
                              size="17"
                              class="cursor-pointer d-sm-block d-none mr-1"
                            />
                            <feather-icon
                              icon="SearchIcon"
                              size="17"
                              class="cursor-pointer d-sm-block d-none mr-50"
                            />
                            <div class="dropdown">
                              <b-dropdown variant="link" no-caret toggle-class="p-0" right>
                                <template #button-content>
                                  <feather-icon
                                    icon="MoreVerticalIcon"
                                    size="17"
                                    class="align-middle text-body"
                                  />
                                </template>
                                <b-dropdown-item> View Contact </b-dropdown-item>
                                <b-dropdown-item> Mute Notifications </b-dropdown-item>
                                <b-dropdown-item> Block Contact </b-dropdown-item>
                                <b-dropdown-item> Clear Chat </b-dropdown-item>
                                <b-dropdown-item> Report </b-dropdown-item>
                              </b-dropdown>
                            </div> -->
                        </div>
                    </header>
                </div>

                <!-- User Chat Area -->
                <vue-perfect-scrollbar
                    ref="refChatLogPS"
                    :settings="perfectScrollbarSettings"
                    class="user-chats scroll-area"
                >
                    <chat-log
                        :chat-data="activeChat"
                        :profile-user-avatar="profileUserDataMinimal.avatar"
                    />
                </vue-perfect-scrollbar>

                <!-- Message Input -->
                <!--<b-form class="chat-app-form" @submit.prevent="sendMessage">
                  <b-input-group class="input-group-merge form-send-message mr-1">
                    <b-form-input
                      v-model="chatInputMessage"
                      :placeholder="$t('enterYourMessage')"
                    />
                  </b-input-group>
                  <b-button variant="primary" type="submit" class="ws-noWrp"> {{$t('send')}} </b-button>
                </b-form>-->
            </div>
        </section>

        <!-- Active Chat Contact Details Sidebar -->
        <chat-active-chat-content-details-sidedbar
            :shall-show-active-chat-contact-sidebar.sync="shallShowActiveChatContactSidebar"
            :contact="activeChat.contact || {}"
        />

        <!-- Sidebar -->
        <portal to="content-renderer-sidebar-left">
            <chat-left-sidebar
                :chats-contacts="chatsContacts"
                :contacts="contacts"
                :active-chat-contact-id="activeChat.contact ? activeChat.contact.userId : null"
                :shall-show-user-profile-sidebar.sync="shallShowUserProfileSidebar"
                :profile-user-data="profileUserData"
                :profile-user-minimal-data="profileUserDataMinimal"
                :mq-shall-show-left-sidebar.sync="mqShallShowLeftSidebar"
                @show-user-profile="showUserProfileSidebar"
                @open-chat="openChatOfContact"
            />
        </portal>
    </div>
</template>

<script>
    import {
        getChatRecord,
        sendMsg,
        setMsgRead,
        getContactList,
        getUnreadCnt,
    } from '@/api/modules/im'
    import store from '@/store'
    import {ref, onUnmounted, nextTick} from '@vue/composition-api'
    import {
        BAvatar,
        BDropdown,
        BDropdownItem,
        BForm,
        BInputGroup,
        BFormInput,
        BButton,
    } from 'bootstrap-vue'
    import VuePerfectScrollbar from 'vue-perfect-scrollbar'
    // import { formatDate } from '@core/utils/filter'
    import {$themeBreakpoints} from '@themeConfig'
    import {useResponsiveAppLeftSidebarVisibility} from '@core/comp-functions/ui/app'
    import ChatLeftSidebar from './ChatLeftSidebar.vue'
    import chatStoreModule from './chatStoreModule'
    import ChatActiveChatContentDetailsSidedbar from './ChatActiveChatContentDetailsSidedbar.vue'
    import ChatLog from './ChatLog.vue'
    import useChat from './useChat'

    export default {
        components: {
            // BSV
            BAvatar,
            BDropdown,
            BDropdownItem,
            BForm,
            BInputGroup,
            BFormInput,
            BButton,

            // 3rd Party
            VuePerfectScrollbar,

            // SFC
            ChatLeftSidebar,
            ChatActiveChatContentDetailsSidedbar,
            ChatLog,
        },
        computed: {
            newMessage() {
                return this.$store.state.im.newMessage
            },
            currContact() {
                return this.$store.state.im.currContact
            },
            contacts() {
                return this.$store.state.im.contacts
            },
        },
        watch: {
            currContact(val) {
                if (val) {
                    const contact = this.contacts.find((x) => x.userId == val)
                    if (contact) {
                        this.openChatOfContact(contact)
                    }
                    this.$store.commit('im/UPDATE_CURR_CONTACT', null)
                }
            },
            newMessage(val) {
                if (!val) {
                    return
                }
                const {contacts} = this.$store.state.im
                // 判断是不是新的联系人
                const msgContact = contacts.find((x) => x.userMobile == val.fromMobile || x.userMobile == val.toMobile)

                if (!msgContact) {
                    //新的联系人
                    getContactList({
                        merchantId: this.$store.state.user.userInfo.merchantId,
                        pageNum: 1,
                        pageSize: 1000,
                        search: '',
                    }).then((res) => {
                        const contacts = res.records || []
                        //获取最新的消息，聊天框中显示
                        // console.log("this.activeChat===", this.activeChat.contact)
                        if (this.activeChat?.contact) {
                            this.openChatOfContact(this.activeChat.contact)
                        }
                        this.$store.commit('im/UPDATE_CONTACTS', contacts)
                    })
                    // getUnreadCnt({
                    //   merchantId: this.$store.state.user.userInfo.merchantId,
                    // }).then((res) => {
                    //   this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                    // })
                } else {
                    const currContact = this.activeChat.contact
                    // console.log("====currContact", currContact)//undefined
                    if (currContact) {
                        if (currContact.userMobile == val.fromMobile || currContact.userMobile == val.toMobile) {
                            this.activeChat.records.push(val)
                            this.$nextTick(() => {
                                const scrollEl = this.$refs.refChatLogPS.$el
                                scrollEl.scrollTop = scrollEl.scrollHeight
                            })
                        } else {
                            getContactList({
                                merchantId: this.$store.state.user.userInfo.merchantId,
                                pageNum: 1,
                                pageSize: 1000,
                                search: '',
                            }).then((res) => {
                                const contacts = res.records || []
                                this.$store.commit('im/UPDATE_CONTACTS', contacts)
                            })
                            // getUnreadCnt({
                            //   merchantId: this.$store.state.user.userInfo.merchantId,
                            // }).then((res) => {
                            //   this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                            // })
                        }
                    } else {
                        getContactList({
                            merchantId: this.$store.state.user.userInfo.merchantId,
                            pageNum: 1,
                            pageSize: 1000,
                            search: '',
                        }).then((res) => {
                            const contacts = res.records || []
                            this.$store.commit('im/UPDATE_CONTACTS', contacts)
                        })
                        // getUnreadCnt({
                        //   merchantId: this.$store.state.user.userInfo.merchantId,
                        // }).then((res) => {
                        //   this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                        // })
                    }
                }
                this.$store.commit('im/SET_NEW_MESSAGE', null)
            },
        },
        mounted() {
            if (this.currContact) {
                const contact = this.contacts.find((x) => x.userId == this.currContact)
                if (contact) {
                    this.openChatOfContact(contact)
                }
                this.$store.commit('im/UPDATE_CURR_CONTACT', null)
            }
        },
        setup() {
            const CHAT_APP_STORE_MODULE_NAME = 'app-chat'

            // Register module
            if (!store.hasModule(CHAT_APP_STORE_MODULE_NAME)) {
                store.registerModule(CHAT_APP_STORE_MODULE_NAME, chatStoreModule)
            }

            // UnRegister on leave
            onUnmounted(() => {
                if (store.hasModule(CHAT_APP_STORE_MODULE_NAME)) {
                    store.unregisterModule(CHAT_APP_STORE_MODULE_NAME)
                }
            })

            const {resolveAvatarBadgeVariant} = useChat()

            // Scroll to Bottom ChatLog
            const refChatLogPS = ref(null)
            const scrollToBottomInChatLog = () => {
                const scrollEl = refChatLogPS.value.$el || refChatLogPS.value
                scrollEl.scrollTop = scrollEl.scrollHeight
            }

            // ------------------------------------------------
            // Chats & Contacts
            // ------------------------------------------------
            const chatsContacts = ref([])
            // const contacts = ref([])

            // const fetchChatAndContacts = () => {
            //   store.dispatch('app-chat/fetchChatsAndContacts').then((response) => {
            //     chatsContacts.value = response.data.chatsContacts
            //     contacts.value = response.data.contacts
            //     // eslint-disable-next-line no-use-before-define
            //     profileUserDataMinimal.value = response.data.profileUser
            //   })
            // }

            // fetchChatAndContacts()

            // ------------------------------------------------
            // Single Chat
            // ------------------------------------------------
            const activeChat = ref({})
            const chatInputMessage = ref('')
            const openChatOfContact = (contact) => {
                // Reset send message input value
                //20220916修复偶发无法发送消息的问题
                // chatInputMessage.value = ''
                getChatRecord({
                    merchantId: store.state.user.userInfo.merchantId,
                    pageVO: {
                        pageNum: 1,
                        pageSize: 10000,
                    },
                    userId: contact.userId,
                }).then((res) => {
                    activeChat.value = {
                        contact,
                        records: res.records || [],
                    }
                    setMsgRead({
                        userId: contact.userId,
                        fromMobile: contact.userMobile,
                        merchantId: store.state.user.userInfo.merchantId,
                    }).then((_) => {
                        // const nowTags = store.state.menu.meuns[1].tag || 0
                        // const newTag = parseInt(nowTags) - parseInt(contact.unRead)
                        // store.commit(
                        //   'menu/UPDATE_CHAT_TAG',
                        //   `${newTag <= 0 ? '' : `${newTag}`}`
                        // )
                        contact.unRead = 0
                    })
                    nextTick(() => {
                        scrollToBottomInChatLog()
                    })
                })
                // store.dispatch('app-chat/getChat', { userId }).then((response) => {
                //   activeChat.value = response.data

                //   // Set unseenMsgs to 0
                //   const contact = chatsContacts.value.find((c) => c.id === userId)
                //   if (contact) contact.chat.unseenMsgs = 0

                //   // Scroll to bottom
                //   nextTick(() => {
                //     scrollToBottomInChatLog()
                //   })
                // })

                // if SM device =>  Close Chat & Contacts left sidebar
                // eslint-disable-next-line no-use-before-define
                mqShallShowLeftSidebar.value = false
            }
            const sendMessage = () => {
                console.log("======准备发送消息", chatInputMessage.value)
                if (!chatInputMessage.value) return
                sendMsg({
                    context: chatInputMessage.value,
                    merchantId: store.state.user.userInfo.merchantId,
                    toMobile: activeChat.value.contact.userMobile,
                    toUserId: activeChat.value.contact.userId,
                }).then((res) => {
                    const d1 = new Date()
                    const d2 = new Date(
                        d1.getUTCFullYear(),
                        d1.getUTCMonth(),
                        d1.getUTCDate(),
                        d1.getUTCHours(),
                        d1.getUTCMinutes(),
                        d1.getUTCSeconds()
                    )

                    const msg = {
                        createTime: d2.getTime(),
                        content: chatInputMessage.value,
                        fromMobile: store.state.user.userInfo.virtualMobile,
                        mobile: store.state.user.userInfo.virtualMobile,
                        toMobile: activeChat.value.contact.userMobile,
                        username: activeChat.value.contact.username,
                    }
                    console.log("========66666")
                    chatInputMessage.value = ''

                    activeChat.value.records.push(msg)

                    activeChat.value.contact.content = chatInputMessage.value
                    activeChat.value.contact.createTime = d2.getTime()

                    nextTick(() => {
                        scrollToBottomInChatLog()
                    })
                })
            }

            const perfectScrollbarSettings = {
                maxScrollbarLength: 150,
            }

            // User Profile Sidebar
            // ? Will contain all details of profile user (e.g. settings, about etc.)
            const profileUserData = ref({})
            // ? Will contain id, name and avatar & status
            const profileUserDataMinimal = ref({})

            const shallShowUserProfileSidebar = ref(false)
            const showUserProfileSidebar = () => {
                store.dispatch('app-chat/getProfileUser').then((response) => {
                    profileUserData.value = response.data
                    shallShowUserProfileSidebar.value = true
                })
            }

            // Active Chat Contact Details
            const shallShowActiveChatContactSidebar = ref(false)

            // UI + SM Devices
            // Left Sidebar Responsiveness
            const {mqShallShowLeftSidebar} = useResponsiveAppLeftSidebarVisibility()
            const startConversation = () => {
                if (store.state.app.windowWidth < $themeBreakpoints.lg) {
                    mqShallShowLeftSidebar.value = true
                }
            }

            return {
                // Filters
                // formatDate,

                // useChat
                resolveAvatarBadgeVariant,

                // Chat & Contacts
                chatsContacts,
                // contacts,

                // Single Chat
                refChatLogPS,
                activeChat,
                chatInputMessage,
                openChatOfContact,
                sendMessage,

                // Profile User Minimal Data
                profileUserDataMinimal,

                // User Profile Sidebar
                profileUserData,
                shallShowUserProfileSidebar,
                showUserProfileSidebar,

                // Active Chat Contact Details
                shallShowActiveChatContactSidebar,

                // UI
                perfectScrollbarSettings,

                // UI + SM Devices
                startConversation,
                mqShallShowLeftSidebar,
            }
        },
    }
</script>

<style lang="scss" scoped></style>

<style lang="scss">
    @import '~@core/scss/base/pages/app-chat.scss';
    @import '~@core/scss/base/pages/app-chat-list.scss';
</style>
