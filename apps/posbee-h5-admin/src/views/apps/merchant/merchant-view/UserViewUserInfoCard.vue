<template>
    <b-card>
        <b-row>
            <!-- User Info: Left col -->
            <b-col cols="12" xl="12" class="d-flex justify-content-between flex-column">
                <!-- User Avatar & Action Buttons -->
                <div class="d-flex justify-content-start">
                    <b-avatar :src="userData.logo" :text="avatarText(userData.merchantName)" :variant="`light-primary`" size="104px" rounded />
                    <div class="d-flex flex-column ml-1 justify-content-between pb-12">
                        <div class="mb-1">
                            <h4 class="mb-0">
                                {{ userData.merchantName }}
                            </h4>
                            <span class="card-text">{{ userData.concatMobile }}</span>
                        </div>
                        <div class="domain" v-show="userData.seoDomain">{{ userData.seoDomain }}.fronteats.com</div>
                    </div>
                    <b-button
                        class="my-auto ml-52"
                        :to="{
                            name: 'apps-merchant-edit',
                            params: { id: userData.merchantId }
                        }"
                        variant="primary"
                    >
                        {{ $t('edit') }}
                    </b-button>
                </div>
                <!-- User Stats -->
            </b-col>

            <!-- Right Col: Table -->
            <b-col cols="12" xl="8" class="mt-1">
                <table class="mt-2 mt-xl-0 w-100">
                    <tr>
                        <th class="pb-50" :class="[curLocale === 'en' ? 'w-136' : '120']">
                            <feather-icon icon="UserIcon" class="mr-75" />
                            <span class="font-weight-bold">{{ $t('merName') }}</span>
                        </th>
                        <td class="pb-50">
                            {{ userData.merchantName }}
                        </td>
                    </tr>
                    <tr>
                        <th class="pb-50" :class="[curLocale === 'en' ? 'w-136' : '120']">
                            <feather-icon icon="UserIcon" class="mr-75" />
                            <span class="font-weight-bold">{{ $t('merID') }}</span>
                        </th>
                        <td class="pb-50">
                            {{ userData.mid }}
                        </td>
                    </tr>
                    <tr>
                        <th class="pb-50" :class="[curLocale === 'en' ? 'w-200' : '120']">
                            <feather-icon icon="UserIcon" class="mr-75" />
                            <span class="font-weight-bold">{{ $t('dedicatedPhoneNumber') }}</span>
                        </th>
                        <td class="pb-50">
                            {{ userData.businessMobile }}
                        </td>
                    </tr>
                    <tr>
                        <th class="pb-50 w-120">
                            <feather-icon icon="PhoneIcon" class="mr-75" />
                            <!--Contact Mobile-->
                            <span class="font-weight-bold">{{ $t('contactMobile') }}</span>
                        </th>
                        <td class="pb-50">
                            {{ userData.concatMobile }}
                        </td>
                    </tr>

                    <tr>
                        <th class="pb-50 w-120">
                            <feather-icon icon="MapPinIcon" class="mr-75" />
                            <!--Address-->
                            <span class="font-weight-bold">{{ $t('state') }}</span>
                        </th>
                        <td class="pb-50 text-capitalize">
                            {{ userData.state }}
                        </td>
                    </tr>

                    <tr>
                        <th class="pb-50 w-120">
                            <feather-icon icon="MapPinIcon" class="mr-75" />
                            <!--Address-->
                            <span class="font-weight-bold">{{ $t('address') }}</span>
                        </th>
                        <td class="pb-50 text-capitalize">
                            {{ userData.address }}
                        </td>
                    </tr>

                    <!--营业时间-->
                    <tr>
                        <th class="pb-50 w-120">
                            <feather-icon icon="ClockIcon" class="mr-75" />
                            <!--Business Time-->
                            <span class="font-weight-bold">{{ $t('businessTime') }}</span>
                        </th>
                        <td class="pb-50">
                            <div class="mt-40">
                                <div class="mt-16 color999" v-for="(item, index) in businessTimeList" :key="index">{{ item.weekLabel }}:{{ item.business }}</div>
                            </div>
                        </td>
                    </tr>
                </table>
            </b-col>
        </b-row>
    </b-card>
</template>

<script>
import { BCard, BButton, BAvatar, BRow, BCol, BBadge } from 'bootstrap-vue';
import { avatarText } from '@core/utils/filter';
import { mapState, mapActions } from 'vuex';
import { parseURLParams } from '@/utils/URL';
import { businessText } from '@/mixins/businessText';
// import useUsersList from '../users-list/useUsersList'

export default {
    components: {
        BCard,
        BButton,
        BRow,
        BCol,
        BBadge,
        BAvatar
    },
    props: {
        userData: {
            type: Object,
            required: true
        },
        timeZoneName: {
            type: [String, Number],
            default: null
        }
    },
    mixins: [businessText],
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('merchant', ['birthdayContent'])
    },
    setup() {
        // const { resolveUserRoleVariant } = useUsersList()
        let curLocale = localStorage.getItem('posbee_lang');

        return {
            avatarText,
            // resolveUserRoleVariant,
            businessTimeList: [],
            curLocale
        };
    },
    watch: {
        userData: {
            handler(newVal) {
                if (newVal) {
                    this.curTimeZone = this.timeZoneName;
                    this.businessTimeList = this.showBusinessTextFun(newVal);
                }
            },
            immediate: true
        }
    },
    mounted() {
        parseURLParams(location.href).then((obj) => {
            if (obj?.id) {
                let merchantId = obj.id;
                this.getBirthdayContent(merchantId);
            } else {
                this.getBirthdayContent(this.userInfo.merchantId);
            }
        });
    },
    methods: {
        ...mapActions('merchant', ['getBirthdayContent'])
    }
};
</script>

<style lang="scss" scoped>
.domain {
    color: #0695d4;
}
.ml-52 {
    margin-left: 52px;
}
</style>
