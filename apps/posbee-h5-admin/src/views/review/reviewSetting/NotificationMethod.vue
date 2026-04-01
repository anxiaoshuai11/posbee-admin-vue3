<template>
    <div class="flex-grow-1">
        <div class="notification-method d-flex align-items-center">
            <div class="font-weight-bold mx-12 ws-noWrp">{{ $t('sms_1') }}</div>
            <div class="d-flex flex-wrap align-items-center" style="row-gap: 10px">
                <TextTag v-for="(item, idx) in mobileList" :key="idx" :label="item" :id="idx" @remove="removeMobileTag"></TextTag>
                <b-button v-show="showMobileBtn" variant="outline-primary" size="sm" @click="showNotificationModal('mobile')">+ {{ $t('addPhone') }}</b-button>
            </div>
        </div>
        <div class="notification-method d-flex align-items-center mt-12">
            <div class="font-weight-bold mx-12 ws-noWrp">{{ $t('email') }}</div>
            <div class="d-flex flex-wrap align-items-center" style="row-gap: 10px">
                <TextTag v-for="(item, idx) in emailList" :key="idx" :label="item" :id="idx" @remove="removeEmailTag"></TextTag>
                <b-button v-show="showEmailBtn" variant="outline-primary" size="sm" @click="showNotificationModal('email')">+ {{ $t('addEmail') }}</b-button>
            </div>
        </div>
        <NotificationModal ref="NotificationModal" :type="modalType" @confirm="confirmFun"></NotificationModal>
    </div>
</template>
<script>
import NotificationModal from './NotificationModal.vue';
import TextTag from '@/components/TextTag/TextTag.vue';

export default {
    components: { TextTag, NotificationModal },
    data() {
        return {
            modalTitle: '',
            //弹窗类型
            modalType: 'mobile',
            emailList: [],
            mobileList: []
        };
    },
    computed: {
        showMobileBtn() {
            return this.mobileList.length < 20;
        },
        showEmailBtn() {
            return this.emailList.length < 20;
        }
    },
    methods: {
        confirmFun(val) {
            this.$refs.NotificationModal.visible = false;
            if (this.modalType === 'mobile') {
                if (this.mobileList.includes(val)) {
                    return;
                }
                this.mobileList.push(val);
            } else {
                if (this.emailList.includes(val)) {
                    return;
                }
                this.emailList.push(val);
            }
        },
        showNotificationModal(type) {
            this.modalType = type;
            this.$refs.NotificationModal.visible = true;
        },
        removeMobileTag(index) {
            this.mobileList.splice(index, 1);
        },
        removeEmailTag(index) {
            this.emailList.splice(index, 1);
        },
        setMobileList(list) {
            this.mobileList = list;
        },
        setEmailList(list) {
            this.emailList = list;
        }
    }
};
</script>
<style scoped lang="scss">
.notification-method {
    width: 100%;
    background-color: #f7f6ff;
    border-radius: 10px;
    box-sizing: border-box;
    padding-top: 10px;
    padding-bottom: 10px;
}
</style>
