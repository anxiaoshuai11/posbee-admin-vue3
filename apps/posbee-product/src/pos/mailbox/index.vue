<template>
    <div class="mailbox">
        <NavBar :title="title"></NavBar>
        <div class="content">
            <Mobile v-if="pageStatus === 1" @changeStatus="changeStatus"></Mobile>
            <BindMail v-if="pageStatus === 2"></BindMail>
            <OldMail v-if="pageStatus === 3" @changeStatus="changeStatus"></OldMail>
            <NewMail v-if="pageStatus === 4"></NewMail>
        </div>
    </div>
</template>

<script>
import Mobile from './components/Mobile.vue';
import BindMail from './components/BindMail.vue';
import OldMail from './components/OldMail.vue';
import NewMail from './components/NewMail.vue';
import { useMainStore } from '@/store'
export default {
    components: {
        Mobile,
        BindMail,
        OldMail,
        NewMail
    },
    data() {
        return {
            pageStatus: 3
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        title() {
            let obj = this.navBarArr.find((item) => item.status === this.pageStatus);
            if (obj) {
                return obj.title;
            }
            return '';
        },
        navBarArr() {
            return [
                { status: 1, title: this.$t('phoneVerification') },
                { status: 2, title: this.$t('bindEmail') },
                { status: 3, title: this.$t('verifyOriginalEmail') },
                { status: 4, title: this.$t('verifyNewEmail') }
            ];
        }
    },
    mounted() {
        this.userInfo.email ? (this.pageStatus = 3) : (this.pageStatus = 1);
    },
    methods: {
        changeStatus(val) {
            this.pageStatus = val;
        }
    }
};
</script>

<style lang="scss" scoped>
.mailbox {
    width: 100%;

    .content {
        width: inherit;
        padding: 16px 16px 0 16px;
        box-sizing: border-box;
    }
}
</style>
