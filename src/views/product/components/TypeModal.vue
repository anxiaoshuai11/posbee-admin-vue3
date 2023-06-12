<template>
    <!--您选择了“更新同名数据”-->
    <Modal
            v-model="visible"
            title="提示"
            size="lg"
            cancelText="取消"
            confirmText="导入"
            @confirm="$emit('confirm')"
            @cancel="$emit('cancel')"
    >
        <b-row class="d-flex justify-content-center py-40">
            <b-col lg="9" md="12" sm="12">
                <div class="font-weight-bolder font-medium-2">您选择了“更新同名数据”</div>
                <div class="mt-20">如果您选择“更新同名数据”，后台中有同名数据时，则上传文件后，后台中相同菜单项信息均会更新与文件内容一致。</div>
                <div class="mt-20 color999">* 餐品、口味加料库：如果后台中已存在多个同名餐品或口味加料库则需要手动选择您所要更新的数据。</div>
                <div class="py-12 px-16 text-danger prompt mt-20">同名的菜单项信息数据将会被更新，请谨慎操作！</div>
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
