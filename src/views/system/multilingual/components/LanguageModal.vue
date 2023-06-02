<template>
    <Modal
        v-model="visible"
        title="管理语言"
        size="lg"
        cancel-text="取消"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center my-20">
            <b-col lg="9" md="10" sm="12">
                <div class="font-weight-bolder">语言</div>
                <div class="color999 mb-2">该语言名称将会应用在点餐相关界面，会被服务员、客户所浏览</div>
                <div class="tableWrp">
                    <draggable
                        v-model="sortList"
                        group="categoryArr"
                        animation="300"
                        dragClass="dragClass"
                        ghostClass="ghostClass"
                        chosenClass="chosenClass"
                        filter=".disableDrag"
                    >
                        <div class="drag-item" v-for="(item, rowIndex) in sortList" :key="rowIndex">
                            <feather-icon icon="ListIcon" size="32" class="cursor-pointer"/>
                            <b-input-group class="mx-20">
                                <b-form-input maxlength="50" v-model="item.name" placeholder="输入描述"/>
                                <b-input-group-append>
                                    <b-dropdown :text="setLangText(item.code)" variant="outline-primary">
                                        <b-dropdown-item
                                            v-for="(option, opIndex) in codeOptions"
                                            :key="opIndex"
                                            @click="selectLanguageFun(option, rowIndex)"
                                        >{{option.codeText}}
                                        </b-dropdown-item>
                                    </b-dropdown>
                                </b-input-group-append>
                            </b-input-group>
                            <div class="d-flex align-items-center ml-12">
                                <PlusIcon @click="addBtn(rowIndex)"></PlusIcon>
                                <XIcon class="ml-12" @click="deleteBtn(rowIndex, item.id)"></XIcon>
                            </div>
                        </div>
                    </draggable>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
    import {
        language_list,
        language_create,
        language_update,
        language_remove,
        language_sort
    } from '@/api/modules/language'
    import draggable from 'vuedraggable'
    import {mapState, mapActions} from 'vuex'

    export default {
        components: {
            draggable
        },
        data() {
            this.codeOptions = [
                {code: 'zh-hans', codeText: 'zh-hans', name: '简体中文'},
                {code: 'en', codeText: 'en', name: 'English'},
                {code: 'diy', codeText: '自定义', name: '自定义'},
            ]
            return {
                visible: false,
                sortList: [
                    {
                        sort: 1,
                        name: '',
                    }
                ],
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('system', ['list']),
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    return
                }
                this.sortList = this.list
                if (this.list.length === 0) {
                    this.sortList.push({
                        sort: this.sortList.length + 1,
                        name: '',
                        merchantId: this.merchantDetail.merchantId
                    })
                }
            }
        },
        methods: {
            ...mapActions('system', ['getLanguageList', 'removeLanguage']),
            addBtn() {
                this.sortList.push({
                    sort: this.sortList.length + 1,
                    name: '',
                    merchantId: this.merchantDetail.merchantId
                })
            }
            ,
            deleteBtn(index) {
                this.sortList.splice(index, 1)
            }
            ,
            selectLanguageFun(option, rowIndex) {
                let curItem = this.sortList[rowIndex]
                //判断是否已经添加过该语言
                let already = this.sortList.some(item => {
                    if (item.code === 'diy') {
                        return false
                    } else if (item.code === option.code) {
                        return true
                    }
                })

                if (already) {
                    this.$message.show({
                        title: '该语言已添加过',
                        icon: 'none',
                        variant: 'secondary'
                    })
                    this.$set(this.sortList, rowIndex, {
                        ...curItem,
                        code: '',
                    })
                } else {
                    this.$set(this.sortList, rowIndex, {
                        ...curItem,
                        code: option.code,
                        name: option.name
                    })
                }
            }
            ,
            setLangText(code) {
                if (code === 'diy') {
                    return '自定义'
                }
                return code ? code : '请选择语言'
            }
            ,
            submitFun({showSubmitLoading}) {
                showSubmitLoading(true)
                //过滤掉没选择语言的
                let list = this.sortList.filter(item => {
                    return item.code
                })
                list = list.map((item, index) => {
                    if (!item.name) {
                        item.name = this.codeOptions.find(option => option.code === item.code)?.name
                    }
                    return {
                        ...item,
                        sort: index
                    }
                })
                language_create(list).then(res => {
                    showSubmitLoading(false)
                    this.getLanguageList(this.merchantDetail.merchantId)
                    this.visible = false
                    this.$message.success()
                }).catch(err => {
                    showSubmitLoading(false)
                })
            }
        }
        ,
    }


</script>

<style lang="scss" scoped>
    ::v-deep .vs__dropdown-toggle {
        border-radius: 0;
    }

    .drag-item {
        height: 76px;
        background-color: #f5f5fa;
        margin-bottom: 20px;
        display: flex;
        align-items: center;
        padding: 0 20px;
        box-sizing: border-box;
    }

    .tableWrp {
        width: 100%;
        height: 60vh;
        overflow-y: auto;
        overflow-x: hidden;
    }
</style>
