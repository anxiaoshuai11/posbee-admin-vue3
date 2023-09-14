<template>
    <div>
        <div class="default-card p-40">
            <!--添加标签类别-->
            <b-button class="mb-32" variant="primary" size="sm" @click="addNewCategoryFun">{{$t('addTagCategory')}}
            </b-button>
            <!--handle=".canDragon"-->
            <draggable
                v-model="categoryArr"
                class="d-flex flex-wrap"
                group="categoryArr"
                animation="300"
                dragClass="dragClass"
                ghostClass="ghostClass"
                chosenClass="chosenClass"
                filter=".disableDrag"
                @start="dragCategoryStart"
                :move="dragCategoryMove"
                @end="dragCategoryEnd"
            >
                <div class="w-100 border-e6e6e6 p-20 mb-12 d-flex mr-12" :class="disableDragFun(item)"
                     v-for="(item, index) in categoryArr" :key="index">
                    <div style="width: 1.71rem; height: 1.71rem">
                        <feather-icon
                            class="cursor-pointer"
                            icon="ListIcon"
                            size="24"
                            v-show="item.categoryId"
                        />
                    </div>
                    <div class="w-100 ml-12">
                        <div class="d-flex justify-content-between">
                            <div class="color333 font-weight-bolder">{{item.categoryName}}</div>
                            <div>
                                <!--添加选项-->
                                <b-button
                                    variant="flat-primary"
                                    class="p-0"
                                    @click="tagFun(item, true)"
                                >{{$t('addOption')}}
                                </b-button>
                                <!--编辑-->
                                <b-button
                                    variant="flat-primary"
                                    class="p-0 ml-20"
                                    @click="tagFun(item, false)"
                                >{{$t('edit')}}
                                </b-button>
                                <b-button
                                    variant="flat-primary"
                                    class="p-0 ml-20"
                                    v-if="item.categoryId"
                                    @click="deleteCategory(item)"
                                >{{$t('delete')}}
                                </b-button>
                            </div>
                        </div>
                        <draggable
                            v-model="item.tagList"
                            class="d-flex flex-wrap"
                            group="tagList"
                            animation="300"
                            dragClass="dragClass"
                            ghostClass="ghostClass"
                            chosenClass="chosenClass"
                            @start="onStart"
                            @end="(val) => onEnd(val, item)"
                        >
                            <div
                                class="tag cursor-pointer d-flex align-items-center mt-lg-20 mt-md-20 mt-sm-20 mr-lg-2 mr-md-1 mr-sm-1"
                                :style="setTagBg(item.color)"
                                v-for="(tag, index) in item.tagList" :key="index">
                                <span class="mr-8 font-small-2" :style="`color: ${item.color}`">{{tag.tagName}}</span>
                                <div @click="deleteTagFun(tag)">
                                    <IconCloseSVG size="14" :fill="item.color"></IconCloseSVG>
                                </div>
                            </div>
                        </draggable>
                    </div>
                </div>
            </draggable>
        </div>
        <ActionTagModal
            ref="ActionTagModal"
            :disableCategory="disableCategory"
            :curCategory="curCategory"/>
    </div>
</template>

<script>
    import ActionTagModal from './components/ActionTagModal'
    import {mapState} from 'vuex'
    import {
        get_tag_category,
        delete_tag,
        category_sort,
        edit_category_tag,
        delete_category
    } from '@/api/modules/setting'
    import draggable from 'vuedraggable'

    export default {
        components: {
            ActionTagModal,
            draggable
        },
        data() {
            return {
                categoryArr: [
                    // {categoryName: '过敏类标签'},
                ],
                disableCategory: false,
                //当前的标签类
                curCategory: {},
                //排序失败的时候回复原来数据
                oldCategoryArr: []
            }
        },
        computed: {
            ...mapState('user', ['userInfo']),
        },
        mounted() {
            this.getTagCategoryList()
            this.$bus.$on('updateTagCategoryList', () => {
                this.getTagCategoryList()
            })
        },
        beforeDestroy() {
            this.$bus.$off('updateTagCategoryList')
        },
        methods: {
            disableDragFun(item) {
                return item.categoryId === 0 ? 'disableDrag' : ''
            },
            getTagCategoryList() {
                get_tag_category({
                    merchantId: this.userInfo.merchantId
                }).then(res => {
                    this.categoryArr = res.map(item => {
                        item.tagList = item?.tagList || []
                        return item
                    })
                })
            },
            tagFun(item, disableCategory = false) {
                this.disableCategory = disableCategory
                this.curCategory = JSON.parse(JSON.stringify(item))
                this.$refs['ActionTagModal'].visible = true
            },
            deleteCategory(item) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: `"${item.categoryName}" ${this.$t('confirm.delete')}`,
                    confirmCallback: ({hideModal}) => {
                        delete_category({
                            categoryId: item.categoryId
                        }).then(() => {
                            this.getTagCategoryList()
                            hideModal()
                            this.$message.success()
                        })
                    }
                })
            },
            //hex转rgba
            hex2Rgba(bgColor, alpha = 0.1) {
                let color = bgColor.slice(1); // 去掉'#'号
                let rgba = [
                    parseInt("0x" + color.slice(0, 2)),
                    parseInt("0x" + color.slice(2, 4)),
                    parseInt("0x" + color.slice(4, 6)),
                    alpha
                ]
                return "rgba(" + rgba.toString() + ")"
            },
            setTagBg(bgColor) {
                return `background-color: ${this.hex2Rgba(bgColor)};`
            },
            deleteTagFun(tag) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //`是否删除“${tag.tagName}”选项`,
                    content: this.langReplace(this.$t('confirm.deleteTag'), tag.tagName),
                    confirmCallback: ({hideModal}) => {
                        delete_tag({
                            merchantId: this.userInfo.merchantId,
                            tagId: tag.tagId
                        }).then(() => {
                            this.getTagCategoryList()
                            hideModal()
                            this.$message.success()
                        })
                    },
                })
            },
            addNewCategoryFun() {
                this.disableCategory = false
                this.curCategory = {}
                this.$refs['ActionTagModal'].visible = true
            },
            onStart() {

            },
            onEnd(val, item) {
                const {tagList, categoryId, color, categoryName, merchantId} = item
                //编辑
                let params = {
                    categoryName,
                    color,
                    categoryId,
                    merchantId,
                    tagInfoList: [
                        ...tagList.map((item, index) => {
                            item.sort = index + 1
                            return item
                        })
                    ]
                }
                edit_category_tag(params).then(() => {
                    this.$message.success()
                }).catch(() => {
                    this.getTagCategoryList()
                })
            },
            dragCategoryStart() {
                this.oldCategoryArr = this.categoryArr
            },
            dragCategoryEnd(val, item) {
                //默认的大类default不需要排序
                let needSort = this.categoryArr.filter(item => {
                    return item.categoryId
                })
                let sorts = needSort.map((item, index) => {
                    return {
                        id: item.categoryId || '',
                        sort: index + 1
                    }
                })
                category_sort({sorts}).then(() => {
                    this.$message.success()
                }).catch(() => {
                    this.categoryArr = this.oldCategoryArr
                })
            },
            dragCategoryMove(e) {
                //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
                if (e.relatedContext.element.categoryId === 0) {
                    return false
                }
                return true
            }
        }
    }

</script>

<style lang="scss" scoped>
    .tag {
        padding: 0.28rem 0.57rem;
        border-radius: 0.28rem;

        span {
            line-height: 1.28rem;
            padding-top: 0.3rem;
        }
    }
</style>
