<template>
    <!-- Need to add height inherit because Vue 2 don't support multiple root ele -->
    <b-card>
        <b-row>
            <!-- Per Page -->
            <b-col cols="12" md="3" sm="12" class="d-flex align-items-center justify-content-start mb-1 mb-md-0">
                <!--show-->
                <label>{{ $t('show') }}</label>
                <v-select v-model="queryParams.pageSize" style="width: 90px" :options="[10, 25, 50, 100]" :clearable="false" class="per-page-selector d-inline-block mx-50" />
                <!--entries-->
                <label>{{ $t('entries') }}</label>
            </b-col>
        </b-row>
        <b-list-group flush class="mt-2">
            <b-list-group-item v-for="(item, index) in list" :key="index">
                <b-media tag="li" no-body>
                    <b-media-aside class="media-left mr-50">
                        <b-avatar class="avatar" size="40" :variant="scoreVariant(item.score)" :text="item.score ? item.score + '' : '0'" />
                    </b-media-aside>

                    <b-media-body>
                        <div class="mail-details">
                            <div class="mail-items">
                                <h5 class="mb-25">
                                    {{ item.username }}
                                </h5>
                                <span class="text-truncate">{{ item.content }}</span>
                            </div>
                            <div class="mail-meta-item">
                                <span class="mail-date">{{ utc2currTime(item.createTime) }}</span>
                            </div>
                        </div>

                        <!-- <div class="mail-message">
              <p class="text-truncate mb-0">
                {{ filterTags(email.message) }}
              </p>
            </div> -->
                    </b-media-body>
                </b-media>
            </b-list-group-item>
        </b-list-group>

        <b-row class="mt-2">
            <b-col cols="12" sm="6" class="d-flex align-items-center justify-content-center justify-content-sm-start">
                <!--Showing {{ dataMeta.from }} to {{ dataMeta.to }} of
          {{ dataMeta.of }} entries-->
                <span class="text-muted">{{ showToEntries }}</span>
            </b-col>
            <!-- Pagination -->
            <b-col cols="12" sm="6" class="d-flex align-items-center justify-content-center justify-content-sm-end">
                <b-pagination
                    v-model="queryParams.pageNum"
                    :total-rows="total"
                    :per-page="queryParams.pageSize"
                    first-number
                    last-number
                    class="mb-0 mt-1 mt-sm-0"
                    prev-class="prev-item"
                    next-class="next-item"
                >
                    <template #prev-text>
                        <feather-icon icon="ChevronLeftIcon" size="18" />
                    </template>
                    <template #next-text>
                        <feather-icon icon="ChevronRightIcon" size="18" />
                    </template>
                </b-pagination>
            </b-col>
        </b-row>
    </b-card>
</template>

<script>
import { getFeedbackList } from '@/api/modules/feedback';
import store from '@/store';
import {
    ref,
    onUnmounted,
    computed,
    watch
    // ref, watch, computed, onUnmounted,
} from '@vue/composition-api';
import {
    BCard,
    BRow,
    BCol,
    BListGroup,
    BListGroupItem,
    BFormInput,
    BInputGroup,
    BInputGroupPrepend,
    BDropdown,
    BDropdownItem,
    BFormCheckbox,
    BMedia,
    BMediaAside,
    BPagination,
    BMediaBody,
    BAvatar
} from 'bootstrap-vue';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { filterTags, formatDateToMonthShort } from '@core/utils/filter';
import { useRouter } from '@core/utils/utils';
import { useResponsiveAppLeftSidebarVisibility } from '@core/comp-functions/ui/app';
import vSelect from 'vue-select';

export default {
    components: {
        BCard,
        BPagination,
        BListGroup,
        BRow,
        BCol,
        BListGroupItem,
        BFormInput,
        BInputGroup,
        BInputGroupPrepend,
        BDropdown,
        BDropdownItem,
        BFormCheckbox,
        BMedia,
        vSelect,
        BMediaAside,
        BMediaBody,
        BAvatar,

        // 3rd Party
        VuePerfectScrollbar
    },
    data() {
        return {
            perfectScrollbarSettings: {
                maxScrollbarLength: 150
            },
            queryParams: {
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageNum: 1,
                pageSize: 10
            },
            total: 10,
            list: []
        };
    },
    computed: {
        utc2currTime() {
            return (timestr) => {
                if (!timestr) return '';
                const date = typeof timestr === 'number' ? timestr : new Date(timestr.replace(/-/g, '/')).getTime();
                const { timeZone } = this.$store.state.user;
                return new Intl.DateTimeFormat('en-US', {
                    dateStyle: 'short',
                    timeStyle: 'short'
                }).format(new Date(date + timeZone * 60 * 60 * 1000));
            };
        },
        pageNum() {
            return this.queryParams.pageNum;
        },
        pageSize() {
            return this.queryParams.pageSize;
        },
        dataMeta() {
            const localItemsCount = this.list.length;
            return {
                from: this.queryParams.pageSize * (this.queryParams.pageNum - 1) + (localItemsCount ? 1 : 0),
                to: this.queryParams.pageSize * (this.queryParams.pageNum - 1) + localItemsCount,
                of: this.total
            };
        },
        scoreVariant() {
            return (score) => {
                if (score >= 7) {
                    return 'light-success';
                }
                if (score <= 3) {
                    return 'light-danger';
                }
                return 'light-warning';
            };
        },
        showToEntries() {
            const { dataMeta } = this;
            return this.langReplace(this.$t('showToEntries'), [dataMeta.from, dataMeta.to, dataMeta.of]);
        }
    },
    watch: {
        pageNum() {
            this.getFeedbackList();
        },
        pageSize() {
            this.getFeedbackList();
        }
    },
    mounted() {
        this.getFeedbackList();
    },
    methods: {
        getFeedbackList() {
            getFeedbackList(this.queryParams).then((res) => {
                this.list = res.records;
                this.total = res.total;
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>

<style lang="scss">
@import '~@core/scss/base/pages/app-email.scss';
</style>
