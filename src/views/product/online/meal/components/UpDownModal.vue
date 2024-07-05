<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="md" @confirm="batchUpDown" @cancel="visible = false">
        <div class="py-40 px-32">
            <span>{{ contentTitle }}</span>
            <b-row class="m-0 p-0">
                <b-col lg="12" md="12" sm="12" class="d-flex mt-20">
                    <b-form-checkbox
                        class="mr-40"
                        v-model="orderingChannelIds"
                        v-for="item in channelArr"
                        :key="item.id"
                        :value="item.id"
                        :disabled="item.disable"
                        @change="(val) => (orderingChannelIds = val)"
                    >
                        {{ item.name }}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </div>
    </Modal>
</template>

<script>
import { meal_channel_update_batch } from '@/api/modules/product';
import { mapState } from 'vuex';
export default {
    props: {
        type: {
            type: [Number, null],
            default: null
        }
    },
    data() {
        return {
            title: '',
            contentTitle: '',
            visible: false,
            //服务端返回的渠道数据
            channelArr: [
                {
                    id: 3,
                    name: this.$t('pickup')
                },
                {
                    id: 4,
                    name: this.$t('carPickUp')
                },
                {
                    id: 2,
                    name: this.$t('delivery')
                }
            ],
            orderingChannelIds: [2, 3, 4]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds']),
        ...mapState('menuList', ['menuDetail', 'menuChannels'])
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.orderingChannelIds = this.menuChannels;
                this.channelArr = this.channelArr.map((item) => {
                    const isMenuSupport = this.menuChannels.includes(item.id);
                    item.disable = !isMenuSupport;
                    return item;
                });
                if (this.type) {
                    this.contentTitle = this.langReplace(this.$t('selectListingBusiness'), [this.mealIds.length]);
                } else {
                    this.contentTitle = this.langReplace(this.$t('selectDelistingBusiness'), [this.mealIds.length]);
                }
            }
        },
        type: {
            handler(newVal) {
                if (newVal) {
                    this.title = this.$t('batchListing');
                } else {
                    this.title = this.$t('batchDelisting');
                }
            }
        }
    },

    methods: {
        batchUpDown() {
            const params = {
                mealIds: this.mealIds,
                merchantId: this.merchantDetail.merchantId,
                orderingChannelIds: this.orderingChannelIds,
                type: this.type
            };
            meal_channel_update_batch(params).then(() => {
                this.$message.success();
                this.$store.dispatch('mealList/getMealList');
                this.visible = false;
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
