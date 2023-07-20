<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <validation-observer #default="{ invalid }">
            <!-- 起送价 -->
            <LineTitle :title="$t('liftPrice')"></LineTitle>
            <validation-provider #default="{ errors }" name="minOrderAmount" rules="">
                <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                    <b-form-input type="text" v-model="minOrderAmount" onkeyup="value = value.replace(/[^\d.]/g, '')"
                        @keydown="(e) => handleInput(e)" @focus="unPriceFormat" @blur="priceFormat" />
                </b-input-group>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <!-- 配送范围最大距离 -->
            <LineTitle :title="$t('maxRange')" class="mt-2"></LineTitle>
            <validation-provider #default="{ errors }" name="maxDeliveryRange" rules="postivedigits">
                <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                    <b-form-input type="text" v-model="maxDeliveryRange" onkeyup="value = value.replace(/[^\d.]/g, '')" />
                </b-input-group>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <!-- 配送范围 -->
            <LineTitle :title="$t('deliverArea')" class="mt-2"></LineTitle>
            <div class="d-flex justify-content-start align-content-center flex-wrap">
                <div class="w-560 mt-2">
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
                            <b-button class="w-120 mt-xs-12" @click="addModalOpen" variant="primary">{{ $t('add')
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
                <div style="width:59rem;height:600px">

                    <GmapMap id="editMap" :center="center" :zoom="zoom">
                        <GmapMarker :position="center"></GmapMarker>
                        <GmapCircle :center="center" :radius="editRadius" :options="editCircleOptions"
                            @radius_changed="circleChange"></GmapCircle>
                    </GmapMap>
                </div>
                <div class="ml-8 p-lg-20 p-md-24 p-sm-20 p-xs-20">
                    <validation-observer ref="deliveryForm" #default="{ invalid }">
                        <LineTitle :title="$t('deliverArea')" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryRange" vid="deliveryRange"
                            rules="required|postivedigits">
                            <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                                <b-form-input type="text" v-model="list.deliveryRange" id="deliveryRange"
                                    @blur="handleRangeChange" onkeyup="value = value.replace(/[^\d.]/g, '')" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <LineTitle :title="$t('deliveryFee')" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryFee" vid="deliveryFee"
                            rules="required|postiveinteger">
                            <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                                <b-form-input type="number" v-model="list.deliveryFee" id="deliveryFee"
                                    onkeyup="value = (/^\d{1,5}$/).test(value) ? value : value.slice(0,5)" />
                                <!-- @blur="deliveryFeeBlur" @focus="deliveryFoucs" -->
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>

                        <LineTitle :title="$t('deliveryTime')" class="mt-2"></LineTitle>
                        <validation-provider #default="{ errors }" name="deliveryTime" vid="deliveryTime"
                            rules="required|positive|integer">
                            <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-2">
                                <b-form-input type="text" v-model="list.deliveryTime" id="deliveryTime"
                                    onkeyup="value = value.replace(/[^\d.]/g, '')" />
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
    update_single_delivery_option,
    delete_delivery_option
} from '@/api/modules/order'
import { mapState } from 'vuex'
import { gmapApi } from 'vue2-google-maps'
import ScopeItem from "./ScopeItem.vue"
import { positiveIntegerFractionalPart } from '@/utils/validators'

export default {
    components: {
        ScopeItem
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
            center: { lat: 45.508, lng: -73.587 },
            zoom: 12,
            radius: 0,
            circleOptions: {
                strokeColor: '#25b2ee',
                strokeOpactiy: 0.9,
                strokeWeight: 2,
                fillColor: '#25b2ee',
                fillOpactiy: 0.2,

            },
            editCircleOptions: {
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
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        google: gmapApi,
    },
    created() {
        this.getDeliver()
    },
    mounted() {
        setTimeout(() => {
            this.initMap()
        }, 1500)

    },
    methods: {
        handleInput(e) {
            positiveIntegerFractionalPart(e, this.minOrderAmount)

            setTimeout(() => {
                const reg = /^\d{1,6}(\.\d{1,2})?$/   //  /^\d{1,5}(\.\d{0,3})?$/

                // ^[1-9]\\d{0,11}(\\.\\d{1,2})?$|^0(\\.\\d{1,2})?$ // 允许12位整数，2位小数的金额 不能输入以0开头
                // /^\d{1,9}$|^\d{1,9}[.]\d{1,2}$/ ， /^\d{1,9}(\.\d{1,2})?$/   小数点前9位 小数点后2位 不允许负数
                let price = this.minOrderAmount + ''
                if (!reg.test(price)) {
                    this.minOrderAmount = this.minOrderAmount.slice(0, 6);
                }
            }, 0)

        },
        unPriceFormat() {
            let str = String(this.minOrderAmount)
            if (str.includes(',')) {
                this.minOrderAmount = str.replace(/,/g, '')
            }
        },
        priceFormat() {
            let num1 = '', num2 = ''
            let val = String(this.minOrderAmount)
            console.log(val);

            if (val && val.includes('.')) {
                num1 = val.split('.')[0]
                num2 = '.' + val.split('.')[1]
            } else if (val) {
                num1 = val
                num2 = ''
            }
            num1 = num1.replace(/(?=\B(\d{3})+$)/g, ',')
            this.minOrderAmount = num1 + num2
        },
        handleKeydown(e) {
            // setTimeout(() => {
            let num = this.list.deliveryFee
            const reg = /^\d{1,6}(\.\d{1,2})?$/
            const key = e.key
            if (!reg.test(num) && key != 'Backspace') {
                console.log(num, 'num---?????????');
                e.preventDefault();
                e.stopPropagation();
            } else {
                console.log(num, 'num---');

            }
            // }, 0);
        },
        // deliveryFeeBlur() { // 金额转化
        //     this.list.deliveryFee = this.list.deliveryFee.replace(/(?=\B(\d{3})+$)/g, ',')
        // },
        // deliveryFoucs() {
        //     this.list.deliveryFee = this.list.deliveryFee ? this.list.deliveryFee.replace(/,/g, '') : ''
        // },
        //地图初始化
        initMap() {
            let { address, city, state, zipCode } = this.merchantDetail
            let merchantAddress = `${address},${state} ${zipCode},${city}`
            console.log(this.google, '//---------地图初始化-', this, merchantAddress);

            let geocoder = new this.google.maps.Geocoder()
            geocoder.geocode({ address: merchantAddress }).then((response, status) => {
                if (response) {
                    this.center = {
                        lat: response.results[0].geometry.location.lat(),
                        lng: response.results[0].geometry.location.lng()
                    }
                    this.$nextTick(() => {
                        this.radius = this.maxDeliveryRange ? parseFloat((this.maxDeliveryRange * 1600).toFixed(2)) : 1000
                    })
                }
            })



        },
        circleChange(val) {
            // this.editRadius = parseFloat((val * 0.00062137).toFixed(2))  // 米转英里
            console.log((val * 0.00062), '33', (val * 0.00062).toFixed(2));
            this.list.deliveryRange = parseFloat((val * 0.00063).toFixed(2))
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
            this.editRadius = Number((val.target.value * 1600).toFixed(2))
            console.log(val.target.value, 'blur---', this.editRadius);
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
            let price = String(this.minOrderAmount).includes(',') ? this.minOrderAmount.replace(/,/g, '') : this.minOrderAmount
            let data = {
                merchantId: this.userInfo.merchantId,
                maxDeliveryRange: this.maxDeliveryRange,
                deliveryOptionDTOList: this.deliveryOptionDTOList,
                minOrderAmount: Number(price) * 100,
                maxDeliveryRange: this.maxDeliveryRange
            }
            delivery_post(data).then(res => {
                this.$message.success()
            })
        },
        // 打开modal
        addModalOpen() {
            this.dialogVisible = true
            this.dialogTitle = this.$t('deliverArea')
            this.editRadius = parseFloat((this.maxDeliveryRange * 1600).toFixed(2))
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
                        optionId: '',
                        merchantId: this.userInfo.merchantId
                    }
                    this.deliveryOptionDTOList.push(data)
                    this.dialogVisible = false
                } else if (this.dialogTitle === this.$t('editDelivery')) {
                    data = {
                        ...this.list,
                        merchantId: this.userInfo.merchantId
                    }
                    update_single_delivery_option(data).then(res => {
                        this.$message.success()
                        this.dialogVisible = false
                    })
                }
            })

        },
        //编辑单个外卖范围
        editScopeItem(val) {
            this.list = val
            this.editRadius = parseFloat((val.deliveryRange * 1600).toFixed(2))
            // this.$set(this.editRadius, 'radius', parseFloat((val.deliveryRange * 1600).toFixed(2)))
            console.log(this.editRadius, 'val', val.deliveryRange, parseFloat((val.deliveryRange * 1600).toFixed(2)));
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
    },
    //  /(?=\B(\d{3})+$)/g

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