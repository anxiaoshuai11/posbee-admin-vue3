<template>
    <!--口味加料库-->
    <div class="default-card p-40 mt-12" id="mealCharging">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{$t('charge')}}</div>
        <b-row>
            <b-col xl="8" lg="10" md="12" sm="12">
                <b-table
                    ref="dragTable"
                    class="border-e6e6e6 w-100"
                    :items="sortList"
                    responsive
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
                        <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun(item, index)">{{ $t('delete') }}</b-button>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="$refs.AddChargingModal.visible = true">
            {{ $t('addModifierGroup') }}
        </b-button>
        <AddChargingModal ref="AddChargingModal" :sortList.sync="sortList" :deleteList.sync="deleteList"></AddChargingModal>
    </div>
</template>

<script>
    import AddChargingModal from "../components/AddChargingModal"
    import {sortTable} from '@/mixins/sortTable'
    import i18n from '@/libs/i18n'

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
                {key: 'name', label: i18n.t('chargeName')},
                {key: 'optionListText', label: i18n.t('modifierName')},
                {key: 'actions', label: i18n.t('actions')},
            ]
            return {
                sortList: [],
                //保存编辑前的数据
                deleteList: [],
            }
        },
        computed: {
            materialAssList() {
                return [
                    ...this.deleteList,
                    ...this.sortList
                ]
            }
        },
        watch: {
            initData(newVal) {
                this.sortList = (newVal.materialAssList || []).map((item, index) => {
                    let optionListText = item.optionList?.map(obj => {
                        return `${obj.name}($${Number(obj.price) / 100})`
                    }).join('、')
                    return {
                        ...item,
                        optionListText,
                        name: item.materialName,
                        id: item.materialId,
                        sort: index
                    }
                })
            }
        },
        mounted() {
            this.initSort(this.$refs.dragTable)
        },
        methods: {
            deleteFun(val, index) {
                //如果有assId，表示是服务器下发，需要修改isDelete
                if(val.assId) {
                    //判断数组中是否已经存在
                    if(!this.deleteList.some(item => item.id === val.id)) {
                        this.deleteList.push({
                            ...val,
                            isDelete: 1
                        })
                    }
                }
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
