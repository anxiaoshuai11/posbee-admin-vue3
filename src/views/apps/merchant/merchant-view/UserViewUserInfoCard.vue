<template>
  <b-card>
    <b-row>
      <!-- User Info: Left col -->
      <b-col
        cols="12"
        xl="12"
        class="d-flex justify-content-between flex-column"
      >
        <!-- User Avatar & Action Buttons -->
        <div class="d-flex justify-content-start">
          <b-avatar
            :src="userData.logo"
            :text="avatarText(userData.merchantName)"
            :variant="`light-primary`"
            size="104px"
            rounded
          />
          <div class="d-flex flex-column ml-1">
            <div class="mb-1">
              <h4 class="mb-0">
                {{ userData.merchantName }}
              </h4>
              <span class="card-text">{{ userData.concatMobile }}</span>
            </div>
            <div class="d-flex flex-wrap">
              <b-button
                :to="{
                  name: 'apps-merchant-edit',
                  params: { id: userData.merchantId },
                }"
                variant="primary"
              >
                Edit
              </b-button>
              <!-- <b-button variant="outline-danger" class="ml-1">
                Delete
              </b-button> -->
            </div>
          </div>
        </div>
        <!-- User Stats -->
      </b-col>

      <!-- Right Col: Table -->
      <b-col cols="12" xl="8" class="mt-1">
        <table class="mt-2 mt-xl-0 w-100">
          <tr>
            <th class="pb-50">
              <feather-icon icon="UserIcon" class="mr-75" />
              <span class="font-weight-bold">Merchant Name</span>
            </th>
            <td class="pb-50">
              {{ userData.merchantName }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="UserIcon" class="mr-75" />
              <span class="font-weight-bold">Dedicated Phone Number</span>
            </th>
            <td class="pb-50">
              {{ userData.businessMobile }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="PhoneIcon" class="mr-75" />
              <span class="font-weight-bold">Contact Mobile</span>
            </th>
            <td class="pb-50">
              {{ userData.concatMobile }}
            </td>
          </tr>
          <!-- <tr>
            <th class="pb-50">
              <feather-icon icon="PhoneIcon" class="mr-75" />
              <span class="font-weight-bold">Business Mobile</span>
            </th>
            <td class="pb-50">
              {{ userData.businessMobile }}
            </td>
          </tr> -->
          <tr>
            <th class="pb-50">
              <feather-icon icon="MapPinIcon" class="mr-75" />
              <span class="font-weight-bold">Address</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ userData.address }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="DollarSignIcon" class="mr-75" />
              <span class="font-weight-bold">Tax</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ userData.tax }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="ClockIcon" class="mr-75" />
              <span class="font-weight-bold">Business Time</span>
            </th>
            <td class="pb-50">
              <div v-for="(item, index) in businessTime" :key="index">
                {{ item.dayOfWeek }} : {{ item.startTime }} - {{ item.endTime }}
              </div>
              <!-- <b-badge
                v-for="(item, index) in userData.posbeeUserTagList"
                :key="index"
                style="margin-right: 5px"
                variant="primary"
              >
                {{ item.tag }}
              </b-badge> -->
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="UserIcon" class="mr-75" />
              <span class="font-weight-bold">PlaceId</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ userData.placeId }}
            </td>
          </tr>
          <tr>
            <th class="pb-50">
              <feather-icon icon="FileTextIcon" class="mr-75" />
              <span class="font-weight-bold">Birthday Content</span>
            </th>
            <td class="pb-50 text-capitalize">
              {{ birthdayContent }}
            </td>
          </tr>
        </table>
      </b-col>
    </b-row>
  </b-card>
</template>

<script>
import { BCard, BButton, BAvatar, BRow, BCol, BBadge } from 'bootstrap-vue'
import { avatarText } from '@core/utils/filter'
import {mapState, mapActions} from 'vuex'
import {parseURLParams} from '@/utils/URL'
// import useUsersList from '../users-list/useUsersList'

export default {
  components: {
    BCard,
    BButton,
    BRow,
    BCol,
    BBadge,
    BAvatar,
  },
  props: {
    userData: {
      type: Object,
      required: true,
    },
  },
  computed: {
    ...mapState('user', ['userInfo']),
    ...mapState('merchant', ['birthdayContent']),
    businessTime() {
      if (this.userData.businessTime) {
        const businessTime = JSON.parse(this.userData.businessTime)
        return businessTime
      }
      return []
    },
  },
  setup() {
    // const { resolveUserRoleVariant } = useUsersList()
    return {
      avatarText,
      // resolveUserRoleVariant,
    }
  },
  mounted() {
    parseURLParams(location.href).then(obj => {
      if (obj?.id) {
        let merchantId = obj.id
        this.getBirthdayContent(merchantId)
      }else {
        this.getBirthdayContent(this.userInfo.merchantId)
      }
    })
  },
  methods: {
    ...mapActions('merchant', ['getBirthdayContent']),
  }
}
</script>

<style></style>
