<template>
    <component :is="tag" v-on="$listeners">
        <b-avatar size="42" :src="user.avatar" class="badge-minimal" variant="primary" />
        <div class="chat-info flex-grow-1">
            <h5 class="mb-0">
                {{ user.username }}
            </h5>
            <p class="card-text text-truncate">
                {{ user.content }}
            </p>
        </div>
        <div v-if="isChatContact" class="chat-meta text-nowrap">
            <small class="float-right mb-25 chat-time">{{ utc2currTime(user.createTime) }}</small>
            <b-badge v-if="user.unRead" pill variant="primary" class="float-right">{{ user.unRead }}</b-badge>
        </div>
    </component>
</template>

<script>
import { BAvatar, BBadge } from 'bootstrap-vue';
import { formatDateToMonthShort } from '@core/utils/filter';
import useChat from './useChat';
import { isToday } from '@/utils/time';

export default {
    components: {
        BAvatar,
        BBadge
    },
    props: {
        tag: {
            type: String,
            default: 'div'
        },
        user: {
            type: Object,
            required: true
        },
        isChatContact: {
            type: Boolean,
            dedfault: false
        }
    },
    computed: {},
    setup() {
        const { resolveAvatarBadgeVariant } = useChat();
        return { formatDateToMonthShort, resolveAvatarBadgeVariant };
    },
    methods: {
        utc2currTime(timestr) {
            /*
        时间逻辑展示：
        1、今天：展示 hh:mm AM/PM。如05:44 AM
        2、今年：展示 MM/DD。如03/07
        3、往年：展示 MM/DD/YYYY。如：03/07/2023
      * */
            if (!timestr) return '';
            const date = typeof timestr === 'number' ? timestr : new Date(timestr.replace(/-/g, '/')).getTime();
            //是否是今天
            if (isToday(timestr)) {
                return Date.intlDateTimeFormat({ timestamp: date, format: 'hh:mm a' });
            } else if (new Date().getFullYear() === new Date(date).getFullYear()) {
                return Date.intlDateTimeFormat({ timestamp: date, format: 'MM/DD' });
            } else {
                return Date.intlDateTimeFormat({ timestamp: date, format: 'MM/DD/YYYY' });
            }
            // const { timeZone } = this.$store.state.user
            // return new Intl.DateTimeFormat('en-US', {
            //   hour: 'numeric',
            //   minute: 'numeric',
            // }).format(new Date(date + timeZone * 60 * 60 * 1000))
        }
    }
};
</script>

<style></style>
