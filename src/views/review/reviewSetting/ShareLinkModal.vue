<template>
    <Modal size="lg" :title="$t('getShareLink')" v-model="visible">
        <b-row>
            <b-col class="py-24">
                <div class="text-center font-weight-bold font-medium-2">Google review Link</div>
                <div class="text-center">Find your store on Google Maps,then copy and paste the review link.</div>
                <div class="text-primary text-center">https://www.google.com/maps/</div>
                <div class="text-center mt-24 font-weight-bold font-medium-2">Yelp review Link</div>
                <div class="text-center text-center">Find the yelp review page,and copy the review link.</div>
                <div class="text-primary text-center">https://www.yelp.com/</div>
                <div class="text-center mt-24 font-weight-bold font-medium-2">Facebook review Link</div>
                <div class="text-center">Find the facebook review page,copy paste the whole link.</div>
                <div class="text-primary text-center">https://www.facebook.com/</div>
            </b-col>
        </b-row>
        <template slot="footer">
            <b-button class="cancel-btn" variant="outline-primary" @click="visible = false">{{ $t('closeBtn') }}</b-button>
        </template>
    </Modal>
</template>

<script>
export default {
    data() {
        return {
            visible: false
        };
    }
};
</script>
<style scoped lang="scss"></style>
