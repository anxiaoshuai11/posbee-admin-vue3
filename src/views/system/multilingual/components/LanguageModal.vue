<template>
    <el-dialog title="管理语言" :visible.sync="visible" width="40%" @open="beforeOpen('dragTable')" @close="visible = false">
        <div class="p-lg-20 p-md-20">
            <LineTitle title="语言"></LineTitle>
            <div class="color999 mb-2">该语言名称将会应用在点餐相关界面，会被服务员、客户所浏览</div>
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <b-table v-show="sortList.length" ref="dragTable" class="border-e6e6e6 w-100" :items="sortList"
                        responsive="lg" :fields="tableColumns" primary-key="id" no-sort-reset hover
                        :empty-text="$t('tableNoData')">
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(groupName)="{ item }">
                            <b-input-group>
                                <b-form-input placeholder="输入描述" />
                                <b-input-group-append>
                                    <b-dropdown text="请选择语言" variant="outline-secondary" right>
                                        <b-dropdown-item>English </b-dropdown-item>
                                        <b-dropdown-item>简体中文</b-dropdown-item>
                                    </b-dropdown>
                                </b-input-group-append>

                            </b-input-group>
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
            <el-button type="primary" @click="visible = false">确 定</el-button>
        </span>
    </el-dialog>
</template>
<script>
import { sortTable } from '@/mixins/sortTable'
export default {
    props: {
        // dialogVisible: {
        //     type: Boolean,
        //     default: false
        // }
    },
    mixins: [sortTable],
    data() {
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'groupName', label: '' },
            { key: 'actions', label: '' },
        ]
        return {
            visible: false,
            sortList: [
                { id: 1, groupName: '服务质量问题' },
                { id: 2, groupName: '出餐太慢' },
                { id: 3, groupName: '客户不满意' },
            ],
        };
    },
    methods: {
        beforeOpen() {
            this.$nextTick(() => {
                this.initSort(this.$refs.dragTable)
            });
        },
        close() {
            this.$emit('close')
        },
        addBtn() {
            this.sortList.push({
                id: this.sortList.length + 1,
                groupName: ''
            })
        },
        deleteBtn(index) {
            this.sortList.splice(index, 1)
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