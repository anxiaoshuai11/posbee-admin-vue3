<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="visible = false">
        <b-row class="p-32">
            <b-col>
                <div class="option-title">
                    <span style="color: red">*</span>
                    {{ $t('orderWay') }}
                </div>
                <b-form-checkbox-group class="mt-20" v-model="selectedChannels">
                    <b-form-checkbox
                        class="mr-40"
                        v-for="item in channelArr"
                        :key="item.id"
                        :value="item.id"
                        :disabled="!item.isChange || item.id == 5"
                        @change="(val) => selectedChannelsChange(val, item.id)"
                    >
                        {{ item.name }}
                    </b-form-checkbox>
                </b-form-checkbox-group>
                <div class="d-flex align-items-center py-20 pl-12 mt-20 color-f6f6f6" v-if="hasOnline">
                    <span class="mr-10">{{ $t('onlineOrderSupportBusiness') }}</span>
                    <b-form-checkbox-group v-model="selectedWays">
                        <b-form-checkbox class="mr-40" v-for="item in onlineWays" :key="item.id" :value="item.id" :disabled="!item.isChange">
                            {{ item.name }}
                        </b-form-checkbox>
                    </b-form-checkbox-group>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
export default {
    props: {
        channelList: {
            type: Array,
            default: () => {
                return [];
            }
        }
    },
    data() {
        //所有线上点餐支持业务id
        this.defaultSelectedWays = [2, 3, 4, 14];
        return {
            visible: false,
            title: this.$t('modifyChannel'),
            //点餐渠道可选项
            channelArr: [],
            //支持业务可选项
            onlineWays: [],
            //点餐渠道勾选项
            selectedChannels: [],
            //支持业务勾选项
            selectedWays: []
        };
    },
    computed: {
        ...mapState('app', ['third']),
        //勾选的渠道ids，用于表单提交
        channelIds() {
            if (this.hasOnline) {
                return [...this.selectedChannels, ...this.selectedWays];
            } else {
                return [...this.selectedChannels];
            }
        },
        hasOnline() {
            return this.selectedChannels.includes(1);
        },
        isZhLang() {
            const curLocale = localStorage.getItem('posbee_lang');
            return curLocale === 'zh-hans';
        }
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.setChannel();
                }
            }
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        //菜单/分组详情（获取当前分组的渠道）
        setChannel() {
            this.channelArr = this.channelList
                .filter((item) => !this.third.includes(item.changeChannelOrderingId))
                .map((item) => {
                    item.id = item.changeChannelOrderingId;
                    if (!this.isZhLang) item.name = item.enName;
                    return item;
                });
            this.onlineWays = this.channelArr[2].child.map((item) => {
                item.id = item.changeChannelOrderingId;
                if (!this.isZhLang) item.name = item.enName;
                return item;
            });

            const list1 = this.channelList.filter((item) => item.isChange);
            this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);
            const list2 = this.channelList[2].child.filter((item) => item.isChange);
            this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
        },
        confirm({ showSubmitLoading }) {
            this.$emit('batchUpDown', this.channelIds, 3, showSubmitLoading);
        },
        cancel() {
            this.resetData();
            this.visible = false;
        },
        selectedChannelsChange(val, id) {
            //当勾选线上点餐按钮时，线上点餐支持业务默认全选
            if (id === 1 && val.includes(1)) {
                let list = this.onlineWays.filter((item) => item.isChange);
                this.selectedWays = list?.map((item) => item.id);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.color-f6f6f6 {
    background-color: #f6f6f6;
}
</style>
