<template>
    <Modal v-model="visible" :title="$t('recipientDetails')" hideFooter @cancel="visible = false">
        <div class="py-24">
            <!--成功列表-->
            <LineTitle :title="$t('successfulList')"></LineTitle>
            <p-table :data="successTableData" border :show-header="false" style="width: 100%" class="mt-12">
                <p-table-column v-for="(col, index) in columns" :key="index" :prop="'col' + (index + 1)" />
            </p-table>
            <!--失败列表-->
            <LineTitle :title="$t('possibleFailures')" class="mt-40"></LineTitle>
            <p-table :data="failedTableData" border :show-header="false" style="width: 100%" class="mt-12">
                <p-table-column v-for="(col, index) in columns" :key="index" :prop="'col' + (index + 1)" />
            </p-table>
        </div>
    </Modal>
</template>

<script>
import { record_more_details } from '@/api/modules/email';
export default {
    name: 'MoreDetailsModal',
    props: {
        id: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            // 每行显示 4 列
            columns: Array(4).fill(''),
            successData: [],
            failedData: []
        };
    },
    computed: {
        // 自动按4个一行拆分数据
        successTableData() {
            return this.setTableData(this.successData);
        },
        failedTableData() {
            return this.setTableData(this.failedData);
        }
    },
    methods: {
        setTableData(list) {
            const rows = [];
            for (let i = 0; i < list.length; i += 4) {
                const row = {};
                for (let j = 0; j < 4; j++) {
                    row[`col${j + 1}`] = list[i + j] || '';
                }
                rows.push(row);
            }
            return rows;
        },
        confirm() {
            this.visible = false;
        },
        openModal() {
            if (this.visible) {
                return;
            }
            this.visible = true;
            record_more_details({ emailRecordId: this.id }).then((res) => {
                this.successData = res['1']?.map((item) => item.toEmail) || [];
                this.failedData = res['2']?.map((item) => item.toEmail) || [];
            });
        }
    }
};
</script>

<style scoped lang="scss"></style>
