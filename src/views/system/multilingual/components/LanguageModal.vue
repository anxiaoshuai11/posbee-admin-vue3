<template>
    <el-dialog title="管理语言" :visible.sync="visible" width="40%" @open="beforeOpen('dragTable')" @close="close">
        <div class="p-lg-20 p-md-20">
            <LineTitle title="语言"></LineTitle>
            <div class="color999 mb-2">该语言名称将会应用在点餐相关界面，会被服务员、客户所浏览</div>
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <b-table ref="dragTable" class="border-e6e6e6 w-100" :items="sortList" responsive="lg"
                        :fields="tableColumns" primary-key="_tabId" no-sort-reset hover :empty-text="$t('tableNoData')">
                        <template #cell()="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(name)="{ item,index }">
                            <b-input-group>
                                <b-form-input v-model="item.name" placeholder="输入描述" />
                                <b-input-group-append>
                                    <v-select v-model="item.code" class="w-120"
                                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" :clearable="false"
                                        :options="codeOptions" @input="(val) => codeChange(val,index)" placeholder="请选择语言" />
                                </b-input-group-append>
                            </b-input-group>
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <div class="d-flex align-items-center w-lg-112 w-md-90 xs-dis-none">
                                <div class="reasonset--item-btn" @click="addBtn(index)">
                                    <feather-icon size="20" icon="PlusIcon" />
                                </div>
                                <div class="reasonset--item-btn ml-lg-2 ml-md-2 ml-sm-1" @click="deleteBtn(index, item.id)"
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
            <b-button variant="outline-primary" class="mr-1" @click="visible = false">取 消</b-button>
            <SubmitButton :loading="submitLoading" :text="$t('confirmBtn')" @click="savaMoreBtn" />
        </span>
    </el-dialog>
</template>
<script>
import {
    language_list,
    language_create,
    language_update,
    language_remove,
    language_sort
} from '@/api/modules/language'
import { mapState, mapActions } from 'vuex'
import vSelect from 'vue-select'
import Sortable from "sortablejs";
import { sortTable } from '@/mixins/sortTable'
import { promiseTimeout } from '@vueuse/core';
export default {
    components: {
        vSelect
    },
    mixins: [sortTable],
    data() {
        return {
            visible: false,
            sortList: [],
            codeOptions: ['zh', 'en', '自定义'],
            codeOptionsSelected: [],
            submitLoading: false,
            tableColumns: [
                { key: 'sort', label: '排序' },
                { key: 'name', label: '语言' },
                { key: 'actions', label: '操作' },
            ]
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['list']),
    },
    mounted() {
    },
    methods: {
        ...mapActions('system', ['getLanguageList', 'removeLanguage']),
        beforeOpen() {
            if (this.sortList.length === 0) {
                this.sortList.push({
                    _tabId: Date.now(),
                    name: '',
                    merchantId: this.userInfo.merchantId
                })
            }
            this.$nextTick(() => {
                this.initSort(this.$refs.dragTable)
                //管理语言 列表
                this.sortList = this.list
                this.codeOptionsSelected = this.list.map(item => item.code)
            });

        },
        close() {
            this.$emit('close')
        },
        addBtn() {
            this.sortList.push({
                _tabId: Date.now(),
                name: '',
                merchantId: this.userInfo.merchantId
            })
        },
        deleteBtn(index, id) {
            if (id) {
                this.removeLanguage([id])
                this.$emit('update:list', list)
            }
            this.sortList.splice(index, 1)
            this.codeOptionsSelected.splice(index, 1)

        },
        // 语言下拉框切换
        codeChange(val,index) {
            let obj = this.codeOptionsSelected.includes(val)
            if(val === '自定义'){
                obj = false
            }
            if (!obj) {
                this.codeOptionsSelected.push(val)
            } else {
                this.$message.show({
                    title: '该语言已添加过',
                    icon: 'none',
                    variant: 'secondary'
                })
                this.sortList[index].code = ''
            }
        },
        //保存
        savaMoreBtn() {
            let arr = this.sortList.filter(item => !item.id) // 没有id的数据
            let arr2 = this.sortList.filter(item => item.id) // 有id的数据

            let curIndex = 0
            let maxIndex = 0

            console.log(this.sortList, '???');

            return
            if (arr.length) {
                maxIndex++
                this.submitLoading = true
                language_create(arr).then(res => {
                    curIndex++
                    if (curIndex === maxIndex) {
                        this.$emit('update:list', list)
                        this.submitLoading = false
                        this.$message.success()
                        this.visible = false
                    }

                }).catch()
            }
            if (arr2.length) {
                maxIndex++
                this.submitLoading = true
                language_update(this.sortList).then(res => {
                    curIndex++
                    if (curIndex === maxIndex) {
                        this.$emit('update:list', list)
                        this.submitLoading = false
                        this.$message.success()
                        this.visible = false
                    }
                }).catch()

            }


        }


    },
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