<template>
    <!--复制分组弹窗-->
    <Modal
        v-model="visible"
        :title="$t('copyExistGroup')"
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="mt-28 mx-0">
            <b-col lg="12" md="12" sm="12">
                <span class="font-weight-bolder">{{$t('group')}}</span>
                <span class="ml-20 color999">{{ $t('selectedGroupTips') }}</span>
            </b-col>
        </b-row>
        <b-row class="mx-0 p-0 my-20">
            <!--可选-->
            <b-col lg="6" md="12" sm="12">
                <div class="bg-f5f5f5 pt-8">
                    <div class="color999 mb-8 px-20">{{$t('canSelect')}}</div>
                    <b-input-group class="input-group-merge px-20">
                        <b-input-group-prepend is-text>
                            <feather-icon
                                icon="SearchIcon"
                                style="color: #D9D9D9"
                                class="cursor-pointer"
                                @click="searchFun"/>
                        </b-input-group-prepend>
                        <b-form-input
                            trim
                            v-model="keywords"
                            @blur="searchFun"
                            @keyup.enter.native="searchFun"
                            :placeholder="$t('enterCategoryName')"/>
                    </b-input-group>
                    <vue-perfect-scrollbar
                        :settings="{maxScrollbarLength: 150}"
                        class="optionalWrp"
                    >
                        <div class="bg-f5f5f5 pt-20">
                            <div
                                class="itemWrp py-24 px-20"
                                v-for="(item, index) in optionalTable"
                                :key="index"
                                style="border: 1px solid #F5F5FA">
                                <b-form-checkbox
                                    v-model="selectedArr"
                                    :value="item.childMenuId"
                                >
                                    <div>{{item.childMenuName}}</div>
                                    <div class="color999">{{item.pathText}}</div>
                                </b-form-checkbox>
                            </div>
                        </div>
                    </vue-perfect-scrollbar>
                </div>
            </b-col>
            <!--已选-->
            <b-col lg="6" md="12" sm="12">
                <div class="bg-f5f5f5">
                    <div class="color999 mb-8 pt-8 px-20">{{$t('selected')}}</div>
                    <vue-perfect-scrollbar
                        :settings="{maxScrollbarLength: 150}"
                        class="selectedWrp"
                    >
                        <draggable
                            v-model="selectedTable"
                            class="d-flex flex-wrap"
                            group="tagList"
                            animation="300"
                            dragClass="dragClass"
                            ghostClass="ghostClass"
                            chosenClass="chosenClass"
                            @start=""
                            @end=""
                        >
                            <div
                                class="itemWrp py-20 px-16 d-flex"
                                style="border: 1px solid #F5F5FA"
                                :key="index"
                                v-for="(item, index) in selectedTable">
                                <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                                <div class="ml-32" style="width: 70%">
                                    <div>{{item.childMenuName}}</div>
                                    <div class="color999">{{item.pathText}}</div>
                                </div>
                                <b-button variant="flat-primary" class="p-0" @click.stop="deleteSelectFun(item.childMenuId)">{{$t('delete')}}</b-button>
                            </div>
                        </draggable>
                    </vue-perfect-scrollbar>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import draggable from 'vuedraggable'
    import {menu_list_copy} from '@/api/modules/product'
    import {mapState} from 'vuex'

    export default {
        components: {
            draggable
        },
        data() {
            return {
                visible: false,
                selectedArr: [],
                keywords: '',
                optionalTable: [],
                selectedTable: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            visible(newVal) {
                if (newVal) {
                    this.searchFun()
                } else {
                    Object.assign(this.$data, this.$options.data())
                }
            },
            selectedArr(newVal) {
                if(!newVal.length) {
                    this.selectedTable = []
                    return
                }
                const {optionalTable} = this
                let ids = this.selectedTable.map(item => item.childMenuId)
                newVal.map(childMenuId => {
                    if(!ids.includes(childMenuId)){
                        this.selectedTable = this.selectedTable.concat(optionalTable.find(item => item.childMenuId === childMenuId))
                    }
                })
                this.selectedTable = this.selectedTable.filter(item => newVal.some(y => y === item.childMenuId))
            }
        },
        methods: {
            searchFun() {
                menu_list_copy({
                    merchantId: this.merchantDetail.merchantId,
                    name: this.keywords
                }).then(res => {
                    this.optionalTable = res.map(item => {
                        item.checked = false
                        //只要显示到父级分组，当前自己的分组需要删除
                        item.path.splice(item.path.length - 1, 1)
                        item.pathText = item.path.join('/')
                        return item
                    })
                })
            },
            deleteSelectFun(childMenuId) {
                this.selectedArr = this.selectedArr.filter(id => id !== childMenuId)
            },
            submitFun() {
                if (this.selectedTable.length) {
                    this.visible = false
                    this.$emit('submit', this.selectedTable)
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .itemWrp {
        width: 100%;
        background-color: #ffffff;
    }

    .optionalWrp {
        width: 100%;
        height: calc(100vh - 390px);
    }

    .selectedWrp {
        width: 100%;
        height: calc(100vh - 350px);
    }
</style>
