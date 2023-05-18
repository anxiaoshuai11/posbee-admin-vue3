<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <!-- 起送价 -->
        <LineTitle title="起送价"></LineTitle>
        <validation-provider #default="{ errors }" name="minOrderAmount" rules="postivedigits">
            <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                <b-form-input type="number" v-model="minOrderAmount" />
            </b-input-group>
            <small class="text-danger">{{ errors[0] }}</small>
        </validation-provider>
        <!-- 配送范围最大距离 -->
        <LineTitle title="配送范围最大距离" class="mt-2"></LineTitle>
        <validation-provider #default="{ errors }" name="maxDeliveryRange" rules="postivedigits">
            <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                <b-form-input type="number" v-model="maxDeliveryRange" />
            </b-input-group>
            <small class="text-danger">{{ errors[0] }}</small>
        </validation-provider>
        <!-- 配送范围 -->
        <LineTitle title="配送范围" class="mt-2"></LineTitle>
        <div class="d-flex justify-content-start align-content-center flex-wrap">
            <div class="w-560 mt-2">
                <div id="map"></div>
            </div>
            <div class="mt-2 ml-8 rangewrap p-lg-20 p-md-24 p-sm-20 p-xs-20">
                <div class="d-sm-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center">
                        <div class="color333 font-weight-bolder">配送范围({{ deliveryOptionDTOList.length }})</div>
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
        <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>

        <!-- dialog -->
        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="60%" ref="deliveryModal">
            <div class="d-flex justify-content-start align-content-center flex-wrap">
                <div style="width:60rem;height:600px">
                    <div id="editMap"></div>
                </div>
                <div class="ml-8 p-lg-20 p-md-24 p-sm-20 p-xs-20">
                    <validation-observer ref="deliveryForm" tag="form">
                        <LineTitle title="配送范围" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryRange" rules="required|postivedigits">
                            <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryRange" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <LineTitle title="配送费" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryFee" rules="required|positive|integer">
                            <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryFee" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>

                        <LineTitle title="配送时长" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryTime" rules="required|positive|integer">
                            <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryTime" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </validation-observer>
                </div>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="singleSaveBtn">确 定</el-button>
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
import { Loader } from '@googlemaps/js-api-loader'
const loader = new Loader({
    apiKey: "AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro",
    version: 'weekly',
    libraries: ["places"]
})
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
            marker: '',
            google: '',
            infoWindow: '',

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
            dialogTitle: '配送范围',

        }
    },
    created() {
        this.initMap()

        this.getDeliver()
    },
    methods: {
        //地图初始化
        initMap() {
            let center = {
                lat: 40.71428,
                lng: -73.998672
            }
            loader.load().then((google) => {
                this.google = google
                this.map = new google.maps.Map(document.getElementById('map'), {
                    center: center,
                    zoom: 14,
                })

                this.marker = new google.maps.Marker({
                    position: center,
                    map: this.map
                })
                new google.maps.Circle({
                    strokeColor: '#25b2ee',
                    strokeOpactiy: 0.9,
                    strokeWeight: 2,
                    fillColor: '#25b2ee',
                    fillOpactiy: 0.2,
                    map: this.map,
                    center: center,
                    radius: this.maxDeliveryRange * 1000 || 1000,
                })
                //  获取当前位置
                // this.infoWindow = new google.maps.InfoWindow();
                // const locationButton = document.createElement("button");
                // locationButton.textContent = "Pan to Current Location";
                // locationButton.classList.add("custom-map-control-button");
                // this.map.controls[google.maps.ControlPosition.TOP_CENTER].push(locationButton);
                // locationButton.addEventListener("click", () => {
                //     if (navigator.geolocation) {
                //         navigator.geolocation.getCurrentPosition(
                //             (position) => {
                //                 const pos = {
                //                     lat: position.coords.latitude,
                //                     lng: position.coords.longitude,
                //                 };

                //                 this.infoWindow.setPosition(pos);
                //                 this.infoWindow.setContent("Location found.");
                //                 this.infoWindow.open(map);
                //                 this.map.setCenter(pos);
                //             },
                //             () => {
                //                 this.handleLocationError(true, this.infoWindow, this.map.getCenter());
                //             }
                //         );
                //     } else {
                //         this.handleLocationError(false, this.infoWindow, this.map.getCenter());
                //     }
                // });
            }).catch(e => { })


        },
        // handleLocationError(browserHasGeolocation, infoWindow, pos) {
        //     infoWindow.setPosition(pos);
        //     infoWindow.setContent(
        //         browserHasGeolocation
        //             ? "Error: The Geolocation service failed."
        //             : "Error: Your browser doesn't support geolocation."
        //     );
        //     infoWindow.open(map);
        // },
        //地图初始化
        singleMap() {
            let center = {
                lat: 40.71428,
                lng: -73.998672
            }
            loader.load().then((google) => {

                this.editMap = new google.maps.Map(document.getElementById('editMap'), {
                    center: center,
                    zoom: 14,
                })
                this.marker = new google.maps.Marker({
                    position: center,
                    map: this.editMap
                })
                new google.maps.Circle({
                    strokeColor: '#25b2ee',
                    strokeOpactiy: 0.9,
                    strokeWeight: 2,
                    fillColor: '#25b2ee',
                    fillOpactiy: 0.2,
                    map: this.editMap,
                    center: center,
                    radius: this.maxDeliveryRange * 1000 || 1000,
                })
                console.log(this.editMap, '>>>>>');
            }).catch(e => { })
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
            this.dialogTitle = '配送范围'
            this.$nextTick(() => {
                this.singleMap()
            })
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
                if (this.dialogTitle === '配送范围') {
                    data = {
                        ...this.list,
                        optionId: ''
                    }
                    this.deliveryOptionDTOList.push(data)
                    this.dialogVisible = false
                } else if (this.dialogTitle === '编辑范围') {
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
            this.$nextTick(() => {
                this.singleMap()
            })
            this.dialogTitle = '编辑范围'
            this.dialogVisible = true
        },
        //删除单个外卖范围
        deleteSopeItem(val) {
            console.log(val, '删除单个');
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