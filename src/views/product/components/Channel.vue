<template>
    <!--点餐渠道-->
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{ $t('orderWay') }}</div>

        <div class="mb-1 p-0" v-for="(item, index) in channelArr" :key="index">
            <b-row class="m-0 p-0">
                <b-col lg="12" md="12" sm="12">
                    <b-form-checkbox :checked="item.check" @change="(check) => channelChangeFun(check, item)">
                        {{ item.name }}
                    </b-form-checkbox>
                </b-col>
            </b-row>
            <b-row class="m-0 p-0">
                <b-col lg="12" md="12" sm="12" class="d-flex mt-20 pl-60">
                    <b-form-checkbox class="mr-20" v-model="modeSelected" v-for="child in item.list" :key="child.id" :value="child.id" @change="(val) => (modeSelected = val)">
                        {{ child.name }}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </div>
    </div>
</template>

<script>
import { menu_channel } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    props: {
        initData: {
            type: Object,
            default: () => {}
        },
        channelData: {
            type: Array | null,
            default: null
        }
    },
    data() {
        return {
            //服务端返回的渠道数据
            channelArr: [],
            channelSelected: [],
            modeSelected: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        //勾选的渠道ids，用于表单提交
        channelIds() {
            if (this.channelSelected) {
                return [...this.channelSelected, ...this.modeSelected];
            }
        }
    },
    watch: {
        initData(newVal) {
            if (!newVal) {
                return;
            }
            const { channelList } = newVal;
            if (!channelList) {
                return;
            }
            // this.channelSelected = channelList[0].isChange ? channelList[0].changeChannelOrderingId : null
            let modeArr = channelList.flatMap((item) => item.child.filter((v) => v.isChange));
            this.modeSelected = modeArr.map((item) => {
                return item.changeChannelOrderingId;
            });
        },
        modeSelected(newVal) {
            this.channelArr = this.channelArr.map((item) => {
                if (item.list?.some((option) => newVal.indexOf(option.id) !== -1)) {
                    item.check = true;
                    this.channelSelected.indexOf(item.id) === -1 ? this.channelSelected.push(item.id) : '';
                }
                if (item.list?.every((option) => newVal.indexOf(option.id) === -1)) {
                    item.check = false;
                    this.channelSelected = this.channelSelected.filter((v) => v !== item.id);
                }
                return item;
            });
        },
        channelData(newVal) {
            if (newVal.length > 0) {
                this.channelArr = this.channelData;
                this.modeSelected = this.channelData.flatMap((item) => item.list?.map((option) => option.id));
            }
        }
    },
    mounted() {
        if (!this.channelData) {
            this.getChannelList();
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
            this.getChannelList();
        },
        getChannelList() {
            menu_channel(this.merchantDetail.merchantId).then((res) => {
                this.channelArr = res;

                this.modeSelected = res.flatMap((item) => item.list?.map((option) => option.id));
            });
        },
        channelChangeFun(check, item) {
            const { list } = item;
            if (check) {
                list.forEach((option) => {
                    if (this.modeSelected.indexOf(option.id) === -1) {
                        this.modeSelected.push(option.id);
                    }
                });
                this.channelSelected.push(item.id);
            } else {
                list.forEach((option) => {
                    const index = this.modeSelected.indexOf(option.id);
                    if (index !== -1) {
                        this.modeSelected.splice(index, 1);
                    }
                });
                this.channelSelected = this.channelSelected.filter((v) => v !== item.id);
            }
        }
    }
};
</script>

<style></style>
