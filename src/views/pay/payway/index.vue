<template>
    <div class="default-card p-md-40 p-lg-40 mt-2">
        <LineTitle title="线上支付方式"></LineTitle>
        <ul class="mt-1">
            <b-media tag="li" class="email-media-list-item" vertical-align="center">
                <template v-slot:aside>
                    <b-form-checkbox :checked="checked" @click.native.stop />
                </template>
                <h5 class="mt-0 mb-1">店内支付</h5>
                <p class="mb-0 color999">
                    选中店内支付后，客户需要到店内进行支付
                </p>
            </b-media>

            <b-media tag="li" class="email-media-list-item" vertical-align="center">
                <template v-slot:aside>
                    <b-form-checkbox :checked="checked" @click.native.stop />
                </template>

                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h5 class="mt-0 mb-1">CardPointe</h5>
                        <p class="mb-0 colorFF3A3A">
                            该功能还未开启，请咨询您的客服经理，协助您开启功能
                        </p>
                    </div>
                    <div @click="visible = true">
                        <i class="el-icon-service color695AFF"></i>
                    </div>
                </div>


            </b-media>

        </ul>
        <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>

        <Modal v-model="visible" title="客服电话" size="md" confirmText="我知道了" @confirm="visible = false"
            @cancel="visible = false">
            <b-row class="mb-20 mt-20 servePhone">
                <b-col cols="12" md="12">
                    <b-link class="font-weight-bolder" style="font-size: 1.5rem;">123456789</b-link>
                </b-col>
            </b-row>
        </Modal>
    </div>
</template>
  
<script>
export default {
    components: {},
    data() {
        return {
            checked: true,
            visible: false,
        };
    },

}
</script>
  
<style lang="scss" scoped>
.email-media-list-item {
    border: 1px solid #e6e6e6;
    padding: 20px;
    width: 56rem;
}

ul {
    padding-left: 0 !important;
}
.servePhone{
    text-align: center;
}
.el-icon-service{
    font-size: 2rem;
}
</style>
  
  