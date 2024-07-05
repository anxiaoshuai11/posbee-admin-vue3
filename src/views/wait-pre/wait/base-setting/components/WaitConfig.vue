<template>
    <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
        <!--添加等位页的选项设置-->
        <LineTitle :title="$t('waitOptions')"></LineTitle>
        <b-row>
            <b-col lg="8" md="12" sm="12">
                <b-table class="mt-20 border-e6e6e6" :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id" :empty-text="$t('tableNoData')">
                    <template #cell(title)="{ item }">
                        <div class="w-136">{{ item.title }}</div>
                    </template>
                    <template #cell(optionsText)="{ item }">
                        <div class="w-136" style="word-wrap: break-word">{{ item.optionsText }}</div>
                    </template>
                    <template #cell(actions)="{ item, index }">
                        <div class="d-flex align-items-center">
                            <!--编辑-->
                            <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="actionModal(item)">{{ $t('edit') }}</b-button>
                            <!--删除-->
                            <b-button variant="flat-primary" class="p-0 ml-20 ws-noWrp" @click="deleteFun(item)">{{ $t('delete') }}</b-button>
                            <MoveSort class="ml-20" v-model="tableData" :index="index" @change="tableSort"></MoveSort>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <!--新增选项-->
        <b-button class="mt-2 mt-40" variant="primary" @click="actionModal({})">{{ $t('newOption') }}</b-button>
        <ActionWaitConfigModal ref="ActionWaitConfigModal" :curItem="curItem"></ActionWaitConfigModal>
    </div>
</template>

<script>
import ActionWaitConfigModal from './ActionWaitConfigModal';
import { merchant_options_list, merchant_options_sort, delete_options } from '@/api/modules/wait';
import { mapState } from 'vuex';

export default {
    components: {
        ActionWaitConfigModal
    },
    data() {
        return {
            tableData: [],
            tableColumns: [
                //选项标题
                { key: 'title', label: this.$t('optionHeading') },
                //选项
                { key: 'optionsText', label: this.$t('option') },
                //操作
                { key: 'actions', label: this.$t('actions') }
            ],
            curItem: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.merchantOptionsList();
        this.$bus.$on('merchantOptionsList', this.merchantOptionsList);
    },
    beforeDestroy() {
        this.$bus.$off('merchantOptionsList');
    },
    methods: {
        merchantOptionsList() {
            merchant_options_list({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                this.tableData = res?.map((item) => {
                    let arr = [];
                    if (item.options) {
                        arr = JSON.parse(item.options).map((op) => {
                            return op.name;
                        });
                    }
                    //选项
                    item.optionsText = arr.join('/');
                    return item;
                });
            });
        },
        actionModal(item) {
            this.curItem = item;
            this.$refs['ActionWaitConfigModal'].visible = true;
        },
        //排序
        tableSort(val) {
            let params = {
                sorts: [
                    ...val.map((item, index) => {
                        return {
                            id: item.id,
                            sort: index + 1
                        };
                    })
                ]
            };
            merchant_options_sort(params).then((res) => {
                this.$message.success();
            });
        },
        deleteFun(item) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: `${item.title} ${this.$t('confirm.delete')}`,
                confirmCallback: ({ hideModal }) => {
                    delete_options(item.id).then(() => {
                        hideModal();
                        this.merchantOptionsList();
                        this.$message.success();
                    });
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
