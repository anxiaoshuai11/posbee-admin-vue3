<template>
    <div class="d-flex flex-column flex-fill fit">
        <div class="w-100">
            <SubTitle :title="$t('waitManagement')"></SubTitle>
        </div>
        <div class="default-card">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-1">
                <template slot="right">
                    <!--等位URL-->
                    <b-button size="sm" variant="primary" @click="copyFun">{{ $t('waitUrl') }}</b-button>
                </template>
            </Tab>
        </div>

        <WaitList v-show="activeIndex === 0"></WaitList>
        <BaseSetting v-show="activeIndex === 1"></BaseSetting>
        <SMS v-show="activeIndex === 2"></SMS>
        <SendMsg v-show="activeIndex === 3"></SendMsg>
    </div>
</template>
<script>
import { getGenerateShortLink } from '@/api/modules/common';
import WaitList from './list/index.vue';
import BaseSetting from './base-setting/index.vue';
import SMS from './SMS/index.vue';
import SendMsg from './send-msg/index.vue';
import { mapState } from 'vuex';
import { domainNameList } from '@/dictionary/domain';
export default {
    components: {
        WaitList,
        BaseSetting,
        SMS,
        SendMsg
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('waitList') },
                { text: this.$t('baseSetting') },
                { text: this.$t('waitSmsSet') }
                // { text: this.$t('manualTransmission') },
            ],
            activeIndex: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex;
    },
    methods: {
        async copyFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let base = 'https://wait.fronttab.com';
            // if(process.env.NODE_ENV !== 'production') {
            //    let obj = domainNameList.find(item => item.env === process.env.NODE_ENV)
            //     if(obj) {
            //         base = obj.origin
            //     }
            // }
            if (process.env.NODE_ENV !== 'production') {
                // let env = process.env.NODE_ENV === "development" ? "pre" : process.env.NODE_ENV
                let obj = domainNameList.find((item) => item.env === process.env.NODE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }
            const url = `${base}/#/wait/mid-${this.merchantDetail.mid}`;
            const params = {
                code: null,
                url
            };
            const shortLink = await getGenerateShortLink(params);
            this.$copyText(shortLink)
                .then((res) => {
                    //复制预约网址成功！
                    this.$message.success(this.$t('copyWaitUrlSuccess'));
                })
                .catch(() => {
                    //复制预约网址失败，请重试！
                    this.$message.error(this.$t('copyWaitUrlError'));
                });
        }
    }
};
</script>
