<template>
    <Modal
        v-model="visible"
        :title="$t('linkCase')"
        size="md"
        :confirmText="$t('confirmBtn')"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center py-40">
            <b-col lg="8" md="8" sm="12">
                <div class="mb-40 d-flex align-items-end">
                    <img style="width: 40px; height: 40px" class="mr-20" v-if="curItem.image" :src="curItem.image" alt="">
                    <span class="font-medium-2 font-weight-bolder">{{curItem.name}}</span>
                </div>
                <div v-if="usageType === 'meal'">
                    <div v-if="paths.length">
                        <!-- 关联在 <span class="num">{{paths.length}}</span> 个餐菜单分组中 -->
                        <div>{{ langReplace(this.$t('linkedNumCategory'), String(paths.length)) }}</div>
                        <div class="mt-20 font-weight-bolder" v-for="(item, index) in paths" :key="index">
                            {{item.join('/')}}
                        </div>
                    </div>
                    <div v-else>{{$t('nolinkCategory')}}</div>
                </div>
                <div v-if="usageType === 'meal'" class="mt-40">
                    <div v-if="materialNameList.length">
                        <!-- 关联了 <span class="num">{{materialNameList.length}}</span> 个口味加料库 -->
                        <div>{{ langReplace(this.$t('linkedNumModifier'), String(materialNameList.length)) }}</div>
                        <div class="mt-20 font-weight-bolder" v-for="(item, index) in materialNameList" :key="index">
                            {{item}}
                        </div>
                    </div>
                    <div v-else>{{$t('nolinkModifier')}}</div>
                </div>

                <div v-if="usageType === 'charging'" class="mt-40">
                    <div v-if="usageArr.length">
                        <!-- 关联了 <span class="num">{{usageArr.length}}</span> 个餐品 -->
                        <div>{{ langReplace(this.$t('linkNumMeal'), String(materialNameList.length)) }}</div>
                        <div class="mt-20 font-weight-bolder" v-for="item in usageArr" :key="item.mealId">
                            {{item.name}}
                        </div>
                    </div>
                    <div v-else>{{$t('nolinkAnyItems')}}</div>
                </div>
            </b-col>
        </b-row>
        <template slot="footer">
            <b-button
                class="resetBtn cancel-btn mr-20 px-40"
                variant="outline-primary"
                @click="visible = false"
            >{{ $t('iKnow') }}
            </b-button>
        </template>
    </Modal>
</template>

<script>
    import {
        material_ass,
        meal_ass
    } from '@/api/modules/product'

    export default {
        props: {
            curItem: {
                type: Object,
                default: () => {}
            },
            //关联类型charging,meal
            usageType: {
                type: String,
                default: 'none'
            }
        },
        data() {
            return {
                visible: false,
                //关联情况
                usageArr: [],
                materialNameList: [],
                paths: []
            }
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    return
                }
                if (this.usageType === 'charging') {
                    material_ass(this.curItem.id).then(res => {
                        this.usageArr = res || []
                    })
                }else if (this.usageType === 'meal') {
                    meal_ass(this.curItem.id).then(res => {
                        const {materialNameList, paths} = res
                        this.materialNameList = materialNameList
                        this.paths = paths
                    })
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .num {
        color: #695AFF;
    }
</style>
