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
            >
                {{ item.name }}
            </b-form-checkbox>
        </b-form-checkbox-group>
        <div class="order-way" v-show="hasOnline">
            <b-form-checkbox-group v-model="selectedWays">
                <b-form-checkbox class="mr-40" v-for="item in onlineWays" :key="item.changeChannelOrderingId" :value="item.changeChannelOrderingId" :disabled="!item.isChange">
                    {{ item.name }}
                </b-form-checkbox>
            </b-form-checkbox-group>
        </div>
    </div>
</template>

<script>
import { menu_channel, menu_detail } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    props: {
        initData: {
            type: Object,
            default: () => {}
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
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['activeMenuId']),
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
        }
    },
    mounted() {
        // this.getChannelList()
        this.getMenuDetail();
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
            // this.getChannelList()
        },
        async getChannelList() {
            await menu_channel(this.merchantDetail.merchantId).then((res) => {
                this.channelArr = res;
                this.onlineWays = this.channelArr[2].list;
            });
        },
        //菜单详情
        getMenuDetail() {
            menu_detail(this.activeMenuId).then((res) => {
                const { channelList } = res;
                // 用于判断详情编辑页是否展示PLUID
                const isThird = channelList.filter((item) => this.third.includes(item.changeChannelOrderingId) && item.isChange);
                this.$store.commit('menuList/SET_THIRD_PLU', Boolean(isThird.length > 0));
                // 这边不需要显示三方外卖渠道
                this.channelArr = channelList
                    .filter((it) => !this.third.includes(it.changeChannelOrderingId))
                    .map((item) => {
                        if (!this.isZhLang) item.name = item.enName;
                        return item;
                    });
                this.onlineWays = this.channelArr[2].child.map((item) => {
                    if (!this.isZhLang) item.name = item.enName;
                    return item;
                });

                const list1 = channelList.filter((item) => item.isChange);
                this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);

                const list2 = channelList[2].child.filter((item) => item.isChange);
                this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.order-way {
    padding: 10px 15px;
    width: 400px;
    background-color: #6a59fc2f;
}
</style>
