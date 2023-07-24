<template>
    <PSidebar
        style="background-color: #ffffff"
        :visible.sync="visible"
        :title="detailObj.name"
    >
        <b-row class="d-flex justify-content-center mt-12">
            <b-col lg="10" md="10" sm="12">
                <Tab
                    :tabArr.sync="tabArr"
                    removePaddingX
                    :activeIndex.sync="activeIndex"
                >
                    <template slot="right">
                        <b-button class="cancel-btn" variant="outline-primary">打印测试单</b-button>
                        <b-button class="px-40 ml-20" variant="primary" @click="submitFun">保存</b-button>
                    </template>
                </Tab>
                <b-row class="mt-40">
                    <b-col lg="8" md="12" sm="12" class="pr-10vw" v-if="activeIndex !== 2">
                        <BaseSetting v-show="activeIndex === 0" ref="BaseSetting" :detail="detailObj"></BaseSetting>
                        <StyleConfig v-show="activeIndex === 1" ref="StyleConfig"></StyleConfig>
                    </b-col>
                    <b-col lg="4" md="12" sm="12" v-if="activeIndex !== 2">

                    </b-col>
                    <b-col lg="12" md="12" sm="12" v-if="activeIndex === 2">
                        <MealSelect ref="MealSelect"></MealSelect>
                    </b-col>
                    <b-col lg="12" md="12" sm="12" v-if="activeIndex === 3">
                        <ChargingSelect ref="ChargingSelect"></ChargingSelect>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </PSidebar>
</template>

<script>
    /*后厨打印方案*/
    import BaseSetting from '../BaseSetting'
    import StyleConfig from './StyleConfig'
    import ChargingSelect from '../ChargingSelect'
    import MealSelect from '../MealSelect'
    import {
        printing_detail,
        printing_update
    } from '@/api/modules/print'

    export default {
        components: {
            BaseSetting,
            StyleConfig,
            ChargingSelect,
            MealSelect
        },
        props: {
            curId: {
                type: [String, Number],
                default: ''
            }
        },
        data() {
            return {
                visible: false,
                activeIndex: 0,
                tabArr: [
                    {text: '基础配置'},
                    {text: '样式配置'},
                    {text: '食品选择'},
                    {text: '加料选择'}
                ],
                detailObj: {}
            }
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    return
                }
                if (this.curId) {
                    printing_detail(this.curId).then(res => {
                        this.detailObj = res
                        this.$refs['BaseSetting'].resetData()
                    })
                }
            }
        },
        methods: {
            submitFun() {
                const {activeIndex} = this
                if (activeIndex === 0) {
                    this.saveBaseSettingFun()
                } else if (activeIndex === 1) {

                }
            },
            saveBaseSettingFun() {
                this.$refs['BaseSetting'].validateFun(params => {

                    printing_update(params).then(res => {
                        this.visible = false
                        this.$message.success()
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .pr-10vw {
        padding-right: 10vw;
        box-sizing: border-box;
    }
</style>
