<template>
    <!--线上状态-->
    <div class="default-card p-40 mt-12" id="OrderWay">
        <div class="color333 font-weight-bolder font-medium-4 mb-24">{{ $t('orderWay') }}</div>
        <b-form-checkbox-group v-model="selectedChannels">
            <b-form-checkbox
                class="mr-40 mb-16"
                v-for="(item, index) in channelArr"
                :key="item.changeChannelOrderingId"
                :value="item.changeChannelOrderingId"
                inline
                :disabled="!item.isChange || index === 0"
                @change="(val) => selectedChannelsChange(val, item.changeChannelOrderingId)"
            >
                {{ item.name }}
            </b-form-checkbox>
        </b-form-checkbox-group>
        <div class="order-way d-flex align-items-center py-20 pl-12" v-if="hasOnline">
            <span class="mr-10">{{ $t('onlineOrderSupportBusiness') }}</span>
            <b-form-checkbox-group v-model="selectedWays">
                <b-form-checkbox class="mr-40" v-for="item in onlineWays" :key="item.changeChannelOrderingId" :value="item.changeChannelOrderingId" :disabled="!item.isChange">
                    {{ item.name }}
                </b-form-checkbox>
            </b-form-checkbox-group>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
    props: {
        initData: {
            type: Object,
            default: () => {}
        },
        channelList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            //服务端返回的渠道数据
            channelArr: [], //点餐渠道
            selectedChannels: [], //点餐渠道id
            onlineWays: [], //取餐渠道
            selectedWays: [] //取餐渠道id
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
        initData(newVal) {
            const { channelList } = newVal;

            const list1 = channelList.filter((item) => item.isChange);
            this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);

            const list2 = channelList[2].child.filter((item) => item.isChange);
            this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
        },
        channelList(newVal) {
            // 用于判断详情编辑页是否展示PLUID
            const isThird = newVal.filter((item) => this.third.includes(item.changeChannelOrderingId) && item.isChange);
            this.$store.commit('menuList/SET_THIRD_PLU', Boolean(isThird.length > 0));
            // 这边不需要显示三方外卖渠道
            this.channelArr = newVal
                .filter((it) => !this.third.includes(it.changeChannelOrderingId))
                .map((item) => {
                    if (!this.isZhLang) item.name = item.enName;
                    return item;
                });
            this.onlineWays = this.channelArr[2].child.map((item) => {
                if (!this.isZhLang) item.name = item.enName;
                return item;
            });

            const list1 = newVal.filter((item) => item.isChange);
            this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);

            const list2 = newVal[2].child.filter((item) => item.isChange);
            this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        selectedChannelsChange(val, id) {
            if (id === 1 && val.includes(1)) {
                let list = this.onlineWays.filter((item) => item.isChange);
                this.selectedWays = list.map((item) => item.changeChannelOrderingId);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.order-way {
    background-color: #f6f6f6;
}
</style>
