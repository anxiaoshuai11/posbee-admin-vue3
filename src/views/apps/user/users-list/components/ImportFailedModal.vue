<template>
    <Modal v-model.sync="infoData.visible" title="部分客户上传失败">
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-table :items="infoData.failedData" :fields="tableColumns" class="ws-noWrp">
                    <template #cell(reason)="{ item }">
                        <div v-text="item.reason" class="reasonWrp">
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <div slot="footer">
            <b-button variant="outline-primary" @click="closeModal">{{ $t('iKnow') }}</b-button>
        </div>
    </Modal>
</template>

<script>
import { mapState } from 'vuex'
export default {
    data() {
        return {
            tableColumns: [
                { key: 'row', label: '行' },
                { key: 'username', label: '客户名称' },
                { key: 'mobile', label: '手机号码' },
                { key: 'email', label: '邮箱' },
                { key: 'reason', label: '失败原因' },
            ],
            infodata: []
        }
    },
    computed: {
        ...mapState('user', ['infoData']),
    },
    methods: {
        closeModal() {
            this.$emit('closeModal')
        }
    }
}

</script>

<style lang="scss" scoped>
.reasonWrp{
    white-space:pre-wrap
}
</style>
