<template>
    <!--您选择了“更新同名数据”-->
    <Modal
            v-model="visible"
            :title="$t('tips')"
            size="lg"
            :cancelText="$t('cancel')"
            :confirmText="$t('import')"
            @confirm="$emit('confirm')"
            @cancel="$emit('cancel')"
    >
        <b-row class="d-flex justify-content-center py-40">
            <b-col lg="9" md="12" sm="12">
                <div class="font-weight-bolder font-medium-2">{{$t('updateSameNameYouSelected')}}</div>
                <div class="mt-20">{{ $t('selectedSameDataTips') }}</div>
                <div class="mt-20 color999">{{ $t('updateMealOrMoifider') }}</div>
                <div class="py-12 px-16 text-danger prompt mt-20">{{$t('exerciseCaution')}}</div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>

    export default {
        data() {
            return {
                visible: false
            }
        }
    }

</script>

<style lang="scss" scoped>
    .prompt {
        border-radius: 4px;
        background-color: #FFF3F3;
    }
</style>
