<template>
    <!--口味加料库-->
    <div class="default-card p-40 mt-12" id="Charging">
        <div class="d-flex align-items-center justify-content-between  mb-24" style="gap:36px">
            <div class="color333 font-weight-bolder font-medium-4">
                {{$t('modifier')}}
            </div>
            <div class="color333 font-weight-bolder font-medium-1" v-show="specificationList.length > 1">
                {{$t('chargingContactSpecification')}}
                <b-form-checkbox class="ml-8" v-model="switchSpec" name="check-button" switch inline />
            </div>
        </div>
        <div class="size-tabs" v-show="switchSpec">
            <div class="tab" :class="{active:tabIndex === index}" v-for="(item,index) in specificationList" :key="index" @click="tabIndex = index">
                {{item.name}}
            </div>
        </div>
        <b-row>
            <b-col xl="8" lg="10" md="12" sm="12">
                <b-table ref="dragTable1" class="border-e6e6e6 w-100" :items="sortList" responsive :fields="tableColumns" show-empty primary-key="sort" no-sort-reset hover :empty-text="$t('tableNoData')">
                    <template #cell(sort)="{item}">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                    </template>
                    <template #cell(actions)="{item, index}">
                        <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun(item, index)">{{ $t('delete') }}</b-button>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button class="px-40" variant="outline-primary" @click="openAddChargin">
            {{ $t('addModifierGroup') }}
        </b-button>
        <AddChargingModal ref="AddChargingModal" :sortList.sync="currentList" :deleteList.sync="deleteList" @addMaterial="addMaterial"></AddChargingModal>
    </div>
</template>

<script>
import AddChargingModal from "./AddChargingModal"
import draggable from 'vuedraggable'
import { Sortable } from 'sortablejs'
import i18n from '@/libs/i18n'
import { mapState } from 'vuex'

export default {
    components: {
        AddChargingModal,
        draggable
    },
    props: {
        initData: {
            type: Object,
            default: () => { }
        },
        specificationList: {
            type: Object,
            default: () => []
        },
    },
    data() {
        return {
            tabIndex: 0,
            oldTabIndex: 0,
            //是否根据规格设置不同的口味加料组
            switchSpec: false,
            //下发的多规格数据
            initMealSpecificationList: [],
            //最终数据
            useMaterialAssList: [],
            //显示的默认数据
            sortList: [],
            //当前表格数据
            currentList: [],
            //保存“删除”的默认数据
            deleteList: [],
            tableColumns: [
                { key: 'sort', label: '' },
                { key: 'name', label: i18n.t('chargeName') },
                { key: 'optionListText', label: i18n.t('modifierName') },
                { key: 'optionSetting', label: i18n.t('optionSetting') },
                { key: 'actions', label: i18n.t('actions') },
            ]
        }
    },
    computed: {
    },
    watch: {
        initData(newVal) {
            const { mealSpecificationList, specificationMaterialEnable } = newVal
            this.initMealSpecificationList = mealSpecificationList
            this.switchSpec = specificationMaterialEnable ? true : false
        },
        specificationList(newVal) {
            const list = JSON.parse(JSON.stringify(newVal))

            this.useMaterialAssList = list.map((spec) => {
                spec.materialList = spec.materialList.map((item, index) => {
                    let optionListText = item.optionList?.map(obj => {
                        return `${obj.name}($${Number(obj.price) / 100})`
                    }).join('、')
                    return {
                        ...item,
                        optionListText,
                        optionSetting: this.setOptionSetting(item),
                        name: item.materialName,
                        id: item.materialId,
                        materialId: item.materialId,
                        sort: index + 1
                    }
                })
                return spec
            })
            this.sortList = this.useMaterialAssList[0].materialList
        },
        useMaterialAssList(newVal) {

        },
        tabIndex: {//规格tab切换
            handler(newVal) {
                this.sortList = this.useMaterialAssList[newVal].materialList.filter(item => !item.isDelete)
                this.deleteList = this.useMaterialAssList[newVal].materialList.filter(item => item.isDelete)
            }
        },
        sortList: {//添加和假删的口味加料
            handler(newVal) {
                this.useMaterialAssList[this.tabIndex].materialList = [
                    ...newVal,
                    // ...this.deleteList
                ]
            }
        },
        switchSpec: {//添加和假删的口味加料
            handler(newVal) {
                if (newVal) {
                    this.tabIndex = this.oldTabIndex
                } else {
                    this.oldTabIndex = this.tabIndex
                    this.tabIndex = 0
                }
            }
        },
    },
    mounted() {
        this.$nextTick(() => {
            this.initSort1(this.$refs.dragTable1)
        })
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data())
        },
        deleteFun(val, index) {
            //如果有assId，表示是服务器下发，需要修改isDelete
            if (val.assId) {
                //判断数组中是否已经存在
                if (!this.deleteList.some(item => item.materialId === val.materialId)) {
                    this.deleteList.push({
                        ...val,
                        isDelete: 1
                    })
                }
            }
            this.sortList.splice(index, 1)
            this.sortList.map((item, index) => item.sort = index + 1)
        },
        openAddChargin() {
            this.currentList = this.sortList
            this.$refs.AddChargingModal.visible = true
        },

        //添加口味加料库
        addMaterial(selectedList) {
            this.deleteList = [] //清空被删除数组

            selectedList.map((newObj) => { newObj.optionSetting = this.setOptionSetting(newObj) })
            //下发多规格：initMealSpecificationList；
            //当前规格：useMaterialAssList[tabIndex]
            //第一步：判断当前规格是否有id，
            //第二步：有id说明是下发的，用它的id在initMealSpecificationList中找到下发时的规格数据。没有说明是新增的，跳过
            //第三步：从下发时的规格中提取出口味库
            //第四步：遍历口味库，对比selectedList，给相同materialId的口味添加assId
            const SpecId = this.useMaterialAssList[this.tabIndex]?.id
            if (SpecId) {
                let targetSpec = []
                let targetMater = []
                let delObjlist = []
                targetSpec = this.initMealSpecificationList.find(item => item.id === SpecId);
                targetMater = targetSpec.materialList

                selectedList.map((newObj) => {
                    targetMater.map((mater) => {
                        if (newObj.materialId === mater.materialId) {
                            newObj.assId = mater.assId
                        }
                    })
                })
                delObjlist = targetMater.filter(item => !selectedList.some(newObj => item.materialId === newObj.materialId))
                //获取被删除的口味
                delObjlist.map(delObj => {
                    this.deleteList.push({
                        ...delObj,
                        isDelete: 1
                    })
                })
            }



            this.sortList = selectedList
            this.sortList.map((item, index) => item.sort = index + 1)
        },
        //初始化排序方法
        initSort1(element) {
            this.$nextTick(() => {
                const el = element.$el.querySelectorAll(".table > tbody")[0];
                this.sortable = Sortable.create(el, {
                    ghostClass: "sortable-ghost", // Class name for the drop placeholder,
                    onEnd: ({ newIndex, oldIndex }) => {
                        let newList = [...this.sortList]
                        this.sortList = []
                        let temp = newList[oldIndex]
                        newList.splice(oldIndex, 1)
                        newList.splice(newIndex, 0, temp)
                        this.$nextTick(() => {
                            const sorts = newList.map((item, index) => index + 1);
                            sorts.sort((a, b) => a - b);
                            this.sortList = newList.map((item, sort) => {
                                item.sort = sorts[sort];
                                return {
                                    ...item
                                }
                            })
                        })

                    },
                    handle: ".cursor-pointer"
                });
            });
        },
        //选项设置文案
        setOptionSetting(item) {
            const minNum = item.minNum ? `${this.$t('isRequired')}${item.minNum}` : ''
            const maxNum = item.maxNum ? `${this.$t('maxSelect')}${item.maxNum}` : ''
            const symbol = minNum && maxNum ? ',' : ''
            let optionSetting = minNum + symbol + maxNum
            optionSetting = optionSetting ? optionSetting : this.$t('noLimitNum')
            return optionSetting
        },
    }
}

</script>

<style scoped lang="scss">
.size-tabs {
    width: 100%;
    overflow-x: scroll;
    display: flex;
    margin-bottom: 24px;
    flex-wrap: wrap;
    .tab {
        flex-shrink: 0;
        margin-right: 32px;
        cursor: pointer;
        &.active {
            color: #5706ea;
            border-bottom: 2px solid #5706ea;
        }
    }
}
::-webkit-scrollbar {
    display: none;
}
</style>
