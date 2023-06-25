<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <validation-observer #default="{ invalid }">
            <!-- 起送价 -->
            <LineTitle :title="$t('liftPrice')"></LineTitle>
            <validation-provider #default="{ errors }" name="minOrderAmount" rules="postivedigits">
                <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                    <b-form-input type="number" v-model="minOrderAmount" />
                </b-input-group>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <!-- 配送范围最大距离 -->
            <LineTitle :title="$t('maxRange')" class="mt-2"></LineTitle>
            <validation-provider #default="{ errors }" name="maxDeliveryRange" rules="postivedigits">
                <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                    <b-form-input type="number" v-model="maxDeliveryRange" />
                </b-input-group>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <!-- 配送范围 -->
            <LineTitle :title="$t('deliverArea')" class="mt-2"></LineTitle>
            <div class="d-flex justify-content-start align-content-center flex-wrap">
                <div class="w-560 mt-2">
                    <!-- <div id="map"></div> -->
                    <GmapMap id="map" :center="center" :zoom="zoom">
                        <GmapMarker :position="center"></GmapMarker>
                        <GmapCircle :center="center" :radius="radius" :options="circleOptions"></GmapCircle>
                    </GmapMap>
                </div>
                <div class="mt-2 ml-8 rangewrap p-lg-20 p-md-24 p-sm-20 p-xs-20">
                    <div class="d-sm-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <div class="color333 font-weight-bolder">{{ $t('deliverArea') }}({{ deliveryOptionDTOList.length
                            }})</div>
                        </div>
                        <div class="mt-xs-12 ml-16 ml-xs-0">
                            <b-button class="w-120 mt-xs-12" @click="editDialog" variant="primary">{{ $t('add')
                            }}</b-button>
                        </div>
                    </div>
                    <div class="mt-1">
                        <div v-for="(item, index) in deliveryOptionDTOList" :key="index">
                            <ScopeItem :item="item" @editBtn="editScopeItem" @deleteBtn="deleteSopeItem"></ScopeItem>
                        </div>
                    </div>
                </div>
            </div>
            <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveIntervalBtn">{{ $t('save')
            }}</b-button>
        </validation-observer>
        <!-- dialog -->
        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="60%">
            <div class="d-flex justify-content-start align-content-center flex-wrap">
                <div style="width:60rem;height:600px">
                    <!-- <div id="editMap"></div> -->
                    <GmapMap id="editMap" :center="center" :zoom="zoom">
                        <GmapMarker :position="center"></GmapMarker>
                        <GmapCircle :center="center" :radius="editRadius" :options="circleOptions" @radius_changed="circleChange"></GmapCircle>
                    </GmapMap>
                </div>
                <div class="ml-8 p-lg-20 p-md-24 p-sm-20 p-xs-20">
                    <validation-observer ref="deliveryForm" #default="{ invalid }">
                        <LineTitle :title="$t('deliverArea')" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryRange" vid="deliveryRange"
                            rules="required|postivedigits">
                            <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryRange" id="deliveryRange"
                                    @input="(val) => handleRangeChange(val)" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <LineTitle :title="$t('deliveryFee')" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryFee" vid="deliveryFee"
                            rules="required|positive|integer">
                            <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryFee" id="deliveryFee" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>

                        <LineTitle :title="$t('deliveryTime')" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryTime" vid="deliveryTime"
                            rules="required|positive|integer">
                            <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryTime" id="deliveryTime" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </validation-observer>
                </div>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false">{{ $t('cancel') }}</el-button>
                <el-button type="primary" @click="singleSaveBtn">{{ $t('confirmBtn') }}</el-button>
            </span>
        </el-dialog>

    </div>
</template>
<script>
import {
    delivery_post,
    delivery_get,
    delete_single_delivery_option,
    delete_delivery_option
} from '@/api/modules/order'
import { mapState } from 'vuex'
// import { Loader } from '@googlemaps/js-api-loader'
// const loader = new Loader({
//     apiKey: "AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro",
//     version: 'weekly',
//     libraries: ["places"]
// })
import ScopeItem from "./ScopeItem.vue"
export default {
    components: {
        ScopeItem
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    data() {
        return {
            map: '',
            editMap: '',
            dialogVisible: false,
            //起送价
            minOrderAmount: null,
            //最大配送范围
            maxDeliveryRange: null,
            //配送范围list
            deliveryOptionDTOList: [],
            list: {
                deliveryRange: null,
                deliveryFee: null,
                deliveryTime: 30
            },
            dialogTitle: this.$t('deliverArea'),
            center: {lat: 45.508, lng: -73.587},
            zoom: 16,
            radius: 0,
            circleOptions: {
                strokeColor: '#25b2ee',
                strokeOpactiy: 0.9,
                strokeWeight: 2,
                fillColor: '#25b2ee',
                fillOpactiy: 0.2,
                editable: true
            },
            editRadius: 0

        }
    },
    created() {
        this.getDeliver()
        this.initMap()

    },
    mounted() {
        // this.initMap()

        // this.getDeliver()
    },
    methods: {
        //地图初始化
        initMap() {
            navigator.geolocation.getCurrentPosition(pos => {
                this.center = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                }
                this.$nextTick(() => {
                    this.radius = this.maxDeliveryRange ? parseFloat((this.maxDeliveryRange * 100).toFixed(10)) : 100
                    console.log(this.maxDeliveryRange, 'll', parseFloat((this.maxDeliveryRange / 100).toFixed(10)));
                })
            })



        },
        circleChange(val){
            console.log(val, '0-----------change');
            this.editRadius = val.toFixed(10)
        },
        //编辑地图初始化
        singleMap(val) {
            // navigator.geolocation.getCurrentPosition(pos => {
            //     // this.center = {
            //     //     lat: pos.coords.latitude,
            //     //     lng: pos.coords.longitude
            //     // }
            //     this.$nextTick(() => {
            //         this.editRadius = this.maxDeliveryRange ? Math.sqrt(this.maxDeliveryRange) * 100 : 100
            //         console.log(this.maxDeliveryRange, 'l------l', Math.sqrt(this.maxDeliveryRange)*100);
            //     })
            // })

            // loader.load().then((google) => {
            //     navigator.geolocation.getCurrentPosition(pos => {
            //         let curPos = {
            //             lat: pos.coords.latitude,
            //             lng: pos.coords.longitude
            //         }
            //         this.editMap = new google.maps.Map(document.getElementById('editMap'), {
            //             center: curPos,
            //             zoom: 12,
            //         })
            //         new google.maps.Marker({
            //             position: curPos,
            //             map: this.editMap
            //         })
            //         let circle = new google.maps.Circle({
            //             strokeColor: '#25b2ee',
            //             strokeOpactiy: 0.9,
            //             strokeWeight: 2,
            //             fillColor: '#25b2ee',
            //             fillOpactiy: 0.2,
            //             map: this.editMap,
            //             center: curPos,
            //             radius: this.list.deliveryRange * 1000 || val * 1000 || 1000,
            //             editable: true
            //         })
            //         google.maps.event.addListener(circle, 'radius_changed', () => {
            //             let range = (circle.getRadius() / 1000).toFixed(2)
            //             this.list.deliveryRange = range

            //         })
            //     })
            // }).catch(e => { })
        },
        handleRangeChange(val) {
            this.debounceFun(() => {
                // this.singleMap(val)
                this.editRadius = val.toFixed(10)
            }, 1000)()

        },
        //获取数据
        getDeliver() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            delivery_get(params).then(res => {
                this.maxDeliveryRange = res.maxDelivery
                this.minOrderAmount = res.minOrderAmount
                this.deliveryOptionDTOList = res.deliveryOptionVOList
            })
        },
        //保存
        saveIntervalBtn() {
            let data = {
                merchantId: this.userInfo.merchantId,
                maxDeliveryRange: this.maxDeliveryRange,
                deliveryOptionDTOList: this.deliveryOptionDTOList,
                minOrderAmount: this.minOrderAmount,
                maxDeliveryRange: this.maxDeliveryRange
            }
            delivery_post(data).then(res => {
                this.$message.success()
            })
        },
        // 打开modal
        editDialog() {
            this.dialogVisible = true
            this.dialogTitle = this.$t('deliverArea')
            this.editRadius = parseFloat((Math.sqrt(this.maxDeliveryRange) * 100).toFixed(10))
            this.list = {
                deliveryRange: null,
                deliveryFee: null,
                deliveryTime: 30
            }

        },
        // 单个配送范围编辑 确定
        singleSaveBtn() {
            let data;
            this.$refs.deliveryForm.validate().then((success) => {
                if (!success) {
                    return
                }
                if (this.dialogTitle === this.$t('deliverArea')) {
                    data = {
                        ...this.list,
                        optionId: ''
                    }
                    this.deliveryOptionDTOList.push(data)
                    this.dialogVisible = false
                } else if (this.dialogTitle === this.$t('editDelivery')) {
                    data = this.list
                    delete_single_delivery_option(data).then(res => {
                        this.$message.success()
                        this.dialogVisible = false
                    })
                }
            })

        },
        //编辑单个外卖范围
        editScopeItem(val) {
            this.list = val
            this.editRadius = Number((Math.sqrt(val.deliveryRange) * 100).toFixed(10))
            this.dialogTitle = this.$t('editDelivery')
            this.dialogVisible = true
        },
        //删除单个外卖范围
        deleteSopeItem(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                optionId: val.optionId
            }
            delete_delivery_option(data).then(res => {
                this.$message.success()
                this.getDeliver()
            })
        },
    }
}
</script>

<style lang="scss" scoped>
.refund-modal {
    .modal-xl {
        max-width: 60px !important;
    }
}

.rangewrap {
    width: 28rem;
    height: 350px;
    background-color: #f4f4f4;
    overflow-y: scroll;
}

#map {
    width: 100%;
    height: 350px;
}

#editMap {
    width: 100%;
    height: 100%;
}

.custom-map-control-button {
    background-color: #fff;
    border: 0;
    border-radius: 2px;
    box-shadow: 0 1px 4px -1px rgba(0, 0, 0, 0.3);
    margin: 10px;
    padding: 0 0.5em;
    font: 400 18px Roboto, Arial, sans-serif;
    overflow: hidden;
    height: 40px;
    cursor: pointer;
}

.custom-map-control-button:hover {
    background: rgb(235, 235, 235);
}
</style>