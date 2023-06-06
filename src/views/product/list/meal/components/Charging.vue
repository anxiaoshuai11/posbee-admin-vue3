<template>
    <!--口味加料库-->
    <div class="default-card p-40 mt-12" id="mealCharging">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">口味加料库</div>
        <b-row>
            <b-col lg="6" md="12" sm="12">
                <b-table
                    ref="dragTable"
                    class="border-e6e6e6 w-100"
                    :items="sortList"
                    responsive="lg"
                    :fields="tableColumns"
                    show-empty
                    primary-key="sort"
                    no-sort-reset
                    hover
                    :empty-text="$t('tableNoData')"
                >
                    <template #cell(sort)="{item}">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun(item, index)">删 除</b-button>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="$refs.AddChargingModal.visible = true">
            添加口味加料库
        </b-button>
        <AddChargingModal ref="AddChargingModal" :sortList.sync="sortList"></AddChargingModal>
    </div>
</template>

<script>
    import AddChargingModal from "./AddChargingModal"
    import {sortTable} from '@/mixins/sortTable'

    export default {
        components: {
            AddChargingModal
        },
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        mixins: [sortTable],
        data() {
            this.tableColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: '口味加料库名称'},
                {key: 'optionListText', label: '口味加料库选项'},
                {key: 'actions', label: '操作'},
            ]
            return {
                sortList: [],
                //保存编辑前的数据
                deleteList: [],
            }
        },
        computed: {
            materialAssList() {
                return {
                    ...this.sortList,
                    ...this.deleteList
                }
            }
        },
        watch: {
            initData(newVal) {
                this.sortList = (newVal.materialAssList || []).map((item, index) => {
                    let optionListText = item.optionList?.map(obj => {
                        return `${obj.name}(¥${Number(obj.price) / 100})`
                    }).join('、')
                    return {
                        ...item,
                        optionListText,
                        name: item.materialName,
                        id: item.materialId,
                        sort: index
                    }
                })
                this.materialAssList = JSON.parse(JSON.stringify(this.sortList))
            },
            sortList(newVal, oldVal) {
                if(newVal.length < oldVal.length) {
                    //删除
                    let delData = oldVal.filter((oldItem) => {
                        return !newVal.some(newItem => oldItem?.id === newItem?.id)
                    })
                    delData.map(item => {
                        if(item.assId) {
                            this.deleteList.push(item)
                        }
                    })
                }
            }
        },
        mounted() {
            this.initSort(this.$refs.dragTable)
        },
        methods: {
            deleteFun(val, index) {
                this.sortList.splice(index, 1)
            },
            resetData() {
                Object.assign(this.$data, this.$options.data())
            }
        }
    }

</script>

<style>

</style>
