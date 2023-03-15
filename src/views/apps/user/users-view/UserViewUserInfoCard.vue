<template>
  <b-card>
    <b-row>
      <!-- User Info: Left col -->
      <b-col
        cols="21"
        xl="6"
        class="d-flex justify-content-between flex-column"
      >
        <!-- User Avatar & Action Buttons -->
        <div class="d-flex justify-content-start">
          <b-avatar
            :src="userData.avatar"
            :text="avatarText(userData.username)"
            :variant="`light-${resolveUserRoleVariant(userData.role)}`"
            size="104px"
            rounded
          />
          <div class="d-flex flex-column ml-1">
            <div class="mb-1">
              <h4 class="mb-0">
                {{ userData.username }}
              </h4>
              <span class="card-text">{{ userData.mobile }}</span>
            </div>
            <div class="d-flex flex-wrap">
              <!--Edit-->
              <b-button
                :to="{ name: 'apps-users-edit', params: { id: userData.userId } }"
                variant="primary"
              >
                {{$t('edit')}}
              </b-button>
              <!--Chat-->
              <b-button
                variant="outline-success"
                class="ml-1"
                @click="startChat"
              >
                {{$t('chat')}}
              </b-button>
            </div>
          </div>
        </div>

        <!-- User Stats -->
        <div class="d-flex align-items-center mt-2">
          <div
            class="d-flex align-items-center mr-2 visit-times-btn"
            style="cursor: pointer"
            @click="getVisitTimeListAjax(null)">
            <b-avatar variant="light-primary" rounded>
              <feather-icon icon="MapPinIcon" size="18" />
            </b-avatar>
            <div class="ml-1">
              <h5 class="mb-0">
                {{ userData.visitNum }}
              </h5>
              <!--Visit Times-->
              <small>{{$t('visitTimes')}}</small>
            </div>
          </div>

          <div class="d-flex align-items-center">
            <b-avatar variant="light-success" rounded>
              <feather-icon icon="MessageCircleIcon" size="18" />
            </b-avatar>
            <div class="ml-1">
              <h5 class="mb-0">
                {{ userData.smsOpen == '1' ? this.$t('Yes') : this.$t('No') }}
              </h5>
              <!--SMSOpen-->
              <small>{{$t('SMSOpen')}}</small>
            </div>
          </div>
        </div>
      </b-col>

      <!-- Right Col: Table -->
      <b-col cols="12" xl="6">
        <table class="mt-2 mt-xl-0 w-100">
          <tr>
            <th class="pb-50">
              <feather-icon icon="UserIcon" class="mr-75" />
              <!--Username-->
              <span class="font-weight-bold">{{$t('userName')}}</span>
            </th>
            <td class="pb-50">
              {{ userData.username }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="PhoneIcon" class="mr-75" />
              <!--Contact-->
              <span class="font-weight-bold">{{$t('contacts')}}</span>
            </th>
            <td class="pb-50">
              {{ userData.mobile }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="StarIcon" class="mr-75" />
              <!--Birthday-->
              <span class="font-weight-bold">{{$t('birthday')}}</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ utc2currTime(userData.birthday) }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="ClockIcon" class="mr-75" />
              <!--firstActiveTime-->
              <span class="font-weight-bold">{{$t('firstActiveTime')}}</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ userData.firstAct }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="ClockIcon" class="mr-75" />
              <!--Last Active Time-->
              <span class="font-weight-bold">{{$t('lastActiveTime')}}</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ userData.lastAct }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="TagIcon" class="mr-75" />
              <!--Tags-->
              <span class="font-weight-bold">{{$t('tags')}}</span>
            </th>
            <td class="pb-50">
              <b-badge
                v-for="(item, index) in userData.posbeeUserTagList"
                :key="index"
                style="margin-right: 5px"
                variant="primary"
              >
                {{ item.tag }}
              </b-badge>
            </td>
          </tr>
        </table>
      </b-col>
    </b-row>
    <div v-show="tableVisible">
      <b-table
        class="visit-times-table"
        striped
        hover
        :fields="tableColumns"
        :items="tableData"
        primary-key="id"
        show-empty
        empty-text="No matching records found"
      ></b-table>
      <!-- Pagination -->
      <Pagination
        :tableData="tableData"
        :totalRows="total"
        @pagination="getVisitTimeListAjax"
      />
    </div>
  </b-card>
</template>

<script>
import {
  BCard,
  BButton,
  BAvatar,
  BRow,
  BCol,
  BBadge,
  BTable,
  BPagination
} from 'bootstrap-vue'
import { avatarText } from '@core/utils/filter'
import useUsersList from '../users-list/useUsersList'
import {mapState, mapActions} from 'vuex'
import Pagination from '@/components/Pagination/index'

export default {
  components: {
    BCard,
    BButton,
    BRow,
    BCol,
    BBadge,
    BAvatar,
    BTable,
    BPagination,
    Pagination
  },
  props: {
    userData: {
      type: Object,
      required: true,
    },
  },
  computed: {
    ...mapState('user', ['visitTimeObj']),
    utc2currTime() {
      return (timestr) => {
        if (!timestr) return ''
        const date =
          typeof timestr === 'number'
            ? timestr
            : new Date(timestr.replace(/-/g, '/')).getTime()
        const { timeZone } = this.$store.state.user
        return new Intl.DateTimeFormat('en-US', {
          dateStyle: 'medium',
        }).format(new Date(date + timeZone * 60 * 60 * 1000))
      }
    },
    tableData() {
      return this.visitTimeObj.list || []
    },
    total() {
      return this.visitTimeObj.total || 0
    }
  },
  methods: {
    ...mapActions('user', ['getVisitTimeList']),
    startChat() {
      const contact = {
        content: '',
        createTime: '',
        headImg: '',
        merchantId: this.$store.state.user.userInfo.merchantId,
        unRead: 0,
        userId: this.userData.id,
        userMobile: this.userData.mobile,
        username: this.userData.username,
      }
      const { contacts } = this.$store.state.im
      if (!contacts.some((x) => x.userId == contact.userId)) {
        this.$store.commit('im/UPDATE_CONTACTS', [contact, ...contacts])
      }
      this.$store.commit('im/UPDATE_CURR_CONTACT', contact.userId)
      this.$router.push({ name: 'apps-chat' })
    },
    //显示visit Times列表
    getVisitTimeListAjax(val={}) {
      let pagination = val || {pageNum: 1, pageSize: 5}
      const {userInfo} = this.$store.state.user
      this.getVisitTimeList({
        ...pagination,
        userId: this.userData.id,
        merchantId: userInfo.merchantId
      }).then(() => {
        this.tableVisible = true
      })
    }
  },
  setup() {
    const { resolveUserRoleVariant } = useUsersList()
    return {
      avatarText,
      resolveUserRoleVariant,
      //是否显示table
      tableVisible: false,
      tableColumns: [],
    }
  },
  mounted() {
    this.tableColumns = [
      //Username
      { key: 'username', label: this.$t('userName') },
      //Birthday
      { key: 'birthday', label: this.$t('birthday') },
      //Mobile
      { key: 'mobile', label: this.$t('mobile')},
      //Start Time
      { key: 'startTime', label: this.$t('startTime') },
    ]
  }
}
</script>

<style lang="scss">
  .visit-times-table{
    margin-top: 20px;
  }
  .visit-times-btn:hover{
    background: rgba(121, 118, 134, 0.05);
  }
</style>
