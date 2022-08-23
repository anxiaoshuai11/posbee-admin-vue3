<template>
  <component :is="tag" v-on="$listeners">
    <b-avatar
      size="42"
      :src="user.avatar"
      class="badge-minimal"
      variant="primary"
    />
    <div class="chat-info flex-grow-1">
      <h5 class="mb-0">
        {{ user.username }}
      </h5>
      <p class="card-text text-truncate">
        {{ user.content }}
      </p>
    </div>
    <div v-if="isChatContact" class="chat-meta text-nowrap">
      <small class="float-right mb-25 chat-time">{{
        utc2currTime(user.createTime)
      }}</small>
      <b-badge v-if="user.unRead" pill variant="primary" class="float-right">
        {{ user.unRead }}
      </b-badge>
    </div>
  </component>
</template>

<script>
import { BAvatar, BBadge } from 'bootstrap-vue'
import { formatDateToMonthShort } from '@core/utils/filter'
import useChat from './useChat'

export default {
  components: {
    BAvatar,
    BBadge,
  },
  props: {
    tag: {
      type: String,
      default: 'div',
    },
    user: {
      type: Object,
      required: true,
    },
    isChatContact: {
      type: Boolean,
      dedfault: false,
    },
  },
  computed: {
    utc2currTime() {
      return (timestr) => {
        if (!timestr) return ''
        const date =
          typeof timestr === 'number'
            ? timestr
            : new Date(timestr.replace(/-/g, '/')).getTime()
        const { timeZone } = this.$store.state.user
        return new Intl.DateTimeFormat('en-US', {
          hour: 'numeric',
          minute: 'numeric',
        }).format(new Date(date + timeZone * 60 * 60 * 1000))
      }
    },
  },
  setup() {
    const { resolveAvatarBadgeVariant } = useChat()
    return { formatDateToMonthShort, resolveAvatarBadgeVariant }
  },
}
</script>

<style></style>
