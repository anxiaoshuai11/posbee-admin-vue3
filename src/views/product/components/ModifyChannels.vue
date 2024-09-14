<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="visible = false">
        <div class="p-40">
            <div class="option-title">
                <span style="color: red">*</span>
                {{ $t('orderWay') }}
            </div>
            <b-form-checkbox-group class="mt-20" v-model="selectedChannels">
                <b-form-checkbox class="mr-40" v-for="item in channelArr" :key="item.id" :value="item.id" :disabled="!item.isChange || item.id == 5">
                    {{ item.name }}
                </b-form-checkbox>
            </b-form-checkbox-group>
            <div v-show="hasOnline" class="mt-20 option-title">{{ $t('onlineOrderSupportBusiness') }}</div>
            <div class="mt-20 order-way" v-show="hasOnline">
                <b-form-checkbox-group v-model="selectedWays">
                    <b-form-checkbox class="mr-40" v-for="item in onlineWays" :key="item.id" :value="item.id" :disabled="!item.isChange">
                        {{ item.name }}
                    </b-form-checkbox>
                </b-form-checkbox-group>
            </div>
        </div>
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
        confirm() {
            this.$emit('batchUpDown', this.channelIds, 3);
        },
        cancel() {
            this.resetData();
            this.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped></style>
