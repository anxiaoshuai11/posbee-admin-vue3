<template>
    <div class="chats">
        <div v-for="(msgGrp, index) in records" :key="index" class="chat" :class="{ 'chat-left': userInfo.virtualMobile === msgGrp.toMobile }">
            <div class="chat-avatar">
                <!-- :src="
            msgGrp.senderId === formattedChatData.contact.id
              ? formattedChatData.contact.avatar
              : profileUserAvatar
          " -->
                <b-avatar size="36" class="avatar-border-2 box-shadow-1" :variant="userInfo.virtualMobile === msgGrp.toMobile ? 'light-primary' : 'light-success'" />
            </div>
            <div class="chat-body">
                <div class="chat-content">
                    <p>{{ msgGrp.content }}</p>
                    <p style="font-size: 12px">
                        {{ utc2currTime(msgGrp.createTime) }}
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { computed } from '@vue/composition-api';
import { BAvatar } from 'bootstrap-vue';
import { formatAMPM } from '@/utils/time';

export default {
    components: {
        BAvatar
    },
    props: {
        chatData: {
            type: Object,
            required: true
        }
        // profileUserAvatar: {
        //   type: String,
        //   required: true,
        // },
    },
    computed: {
        userInfo() {
            return this.$store.state.user.userInfo;
        },
        records() {
            //拿到聊天记录后反转
            return this.chatData?.records.reverse() || [];
        }
    },
    setup(props) {
        const formattedChatData = computed(() => {
            const contact = {
                id: props.chatData.contact.userId,
                avatar: props.chatData.contact.avatar
            };

            const chatLog = props.chatData.records;

            const formattedChatLog = [];
            let chatMessageSenderId = chatLog[0] ? chatLog[0].mobile : undefined;
            let msgGroup = {
                sender: chatMessageSenderId,
                messages: []
            };

            chatLog.forEach((msg, index) => {
                if (chatMessageSenderId === msg.fromMobile) {
                    msgGroup.messages.push({
                        msg: msg.content,
                        time: msg.birthday
                    });
                } else {
                    chatMessageSenderId = msg.toMobile;
                    formattedChatLog.push(msgGroup);
                    msgGroup = {
                        senderId: msg.fromMobile,
                        messages: [
                            {
                                msg: msg.content,
                                time: msg.birthday
                            }
                        ]
                    };
                }
                if (index === chatLog.length - 1) formattedChatLog.push(msgGroup);
            });

            return {
                formattedChatLog,
                contact
                // profileUserAvatar: props.profileUserAvatar,
            };
        });

        return {
            formattedChatData
        };
    },
    methods: {
        utc2currTime(timestr) {
            if (!timestr) return '';
            const date = typeof timestr === 'number' ? timestr : new Date(timestr.replace(/-/g, '/')).getTime();
            return formatAMPM(date, 'MM/dd/yyyy hh:mm:ss AM/PM');
            // const { timeZone } = this.$store.state.user
            // return new Intl.DateTimeFormat('en-US', {
            //   dateStyle: 'short',
            //   timeStyle: 'short',
            // }).format(new Date(date + timeZone * 60 * 60 * 1000))
        }
    }
};
</script>

<style></style>
