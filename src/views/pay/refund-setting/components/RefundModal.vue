<template>
    <el-dialog title="编辑退款原因" :visible.sync="visible" width="40%" @open="beforeOpen('dragTable')" @close="visible = false">
        <div class="p-lg-20 p-md-20">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <b-table ref="dragTable" class="border-e6e6e6 w-100" :items="sortList" responsive="lg"
                        :fields="tableColumns" primary-key="id" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(name)="{ item }">
                            <b-form-input v-model="item.name" placeholder="退款原因" />
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <div class="d-flex align-items-center w-lg-112 w-md-90 ml-2 xs-dis-none">
                                <div class="reasonset--item-btn" @click="addBtn(index)">
                                    <feather-icon size="20" icon="PlusIcon" />
                                </div>
                                <div class="reasonset--item-btn ml-lg-2 ml-md-2 ml-sm-1" @click="deleteBtn(index)"
                                    v-show="sortList.length > 1">
                                    <feather-icon size="20" icon="XIcon" />
                                </div>
                            </div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <span slot="footer" class="dialog-footer">
            <el-button @click="visible = false">取 消</el-button>
            <el-button type="primary" @click="saveReasonBtn">确 定</el-button>
        </span>
    </el-dialog>
</template>
<script>
import { sortTable } from '@/mixins/sortTable'
import { mapState } from 'vuex'
import {
    quick_online_post
} from '@/api/modules/pay'
export default {
    mixins: [sortTable],
    data() {
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'name', label: '退款原因' },
            { key: 'actions', label: '' },
        ]
        return {
            visible: false,
            sortList: [
                {
                    sort: 0,
                    name: '',
                }
            ],
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        
    },
    methods: {
        beforeOpen() {
            this.$nextTick(() => {
                this.initSort(this.$refs.dragTable)
                this.getRefund()
            });
            
        },
        addBtn() {
            this.sortList.push({
                sort:this.sortList.length + 1,
                name: ''
            })
        },
        deleteBtn(index) {
            this.sortList.splice(index, 1)
        },
        saveReasonBtn() {
            this.$emit('saveBtn', this.sortList)
        },
        getRefund() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            }
            quick_online_post(data).then(res => {
                if(res.length !== 0){
                    this.sortList = res
                }
                
            })
        },


    }
}


</script>

<style lang="scss" scoped>
.reasonset {
    &--item {
        /*width: 100%;*/
        background-color: #F5F5FA;
        border-radius: 4px;
        padding: 17px 20px;

        &-btn {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2px solid #E6E6E6;
            background-color: #ffffff;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;

            &:hover {
                transform: scale(1.1);
            }
        }
    }
}
</style>