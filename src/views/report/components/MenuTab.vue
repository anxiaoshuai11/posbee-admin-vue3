<template>
    <div class="items flex-column align-content-center bg-ffffff">
        <div
            v-for="(item, index) in options"
            :key="index"
        >
            <div
                class="tab-item p-20 flex-row align-content-center justify-content-between"
                :class="{
                    'last-item' : index===options.length-1,
                    'bgF5F5FA font-700' : item.type==='all',
                    'label-item' : item.type==='label',
                    'cursor-pointer' : item.type!=='label'
                }"
                :key="selectArr.length"
                @click="changeMenuFun(item)"
            >
                {{$t(item.label)}}
                <b-form-checkbox v-if="item.type==='all'" :indeterminate="isIndeterminate" :checked="checkAll" @change="changeAllCheck"/>
                <div @click.stop v-if="item.type==='item'">
                    <b-form-checkbox :checked="selectArr.indexOf(item.id)!==-1" @change="changeCheckBox(item)" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        options: Array,
        //右侧容器的id，用于控制滚动
        scrollContainerId: {
            type: String,
            default: ''
        }
    },
    data(){
        return{
            checkAll: false,
            selectArr: [],
            isIndeterminate: false,
            isClick: false
        }
    },
    watch: {
        selectArr: function (val) {
            const arr=val.filter(item=>item)
            this.changeIndeterminate(arr)
            const sendArr=[]
            this.options.forEach((item)=>{
                if(this.selectArr.indexOf(item.id)!==-1){
                    sendArr.push(item)
                }
            })
            //发送勾选的数组
            this.$emit('change', sendArr)
        },
        scrollContainerId: {
            handler(newVal) {
                this.$nextTick(() => {
                    //滚动list的容器
                    this.containerEle = document.getElementById(this.scrollContainerId)
                })
            },
            immediate: true
        }
    },
    methods: {
        changeCheckBox (obj) {
            const index=this.selectArr.indexOf(obj.id)
            if(index===-1){
                this.selectArr.push(obj.id)
            }else {
                this.selectArr.splice(index,1)
            }
        },
        changeAllCheck (val) {
            if(val){
                this.selectArr=this.options?.map(item=>item.type==='item' && item.id)
            }else {
                this.selectArr=[]
            }
        },
        changeIndeterminate (arr) {
            const optionsLength=this.options?.filter(item=>item.type==='item').length
            this.checkAll=arr.length===optionsLength
            this.isIndeterminate=arr.length<optionsLength && arr.length>0
        },
        changeMenuFun(obj) {
            if(this.selectArr.indexOf(obj.id)===-1){
                return
            }
            this.isClick = true
            //需要滚动的高度
            let rollingHeight = 0
            //滚动list的容器
            this.options = this.options.map(item => {
                if(item.label === obj.label){
                    let ele = document.getElementById(obj.label)
                    ele && this.containerEle.scrollTo({ top: rollingHeight, behavior: "smooth" });
                    setTimeout(() => {
                        this.isClick = false
                    }, 500)
                }
                let tableItem=document.getElementById(item.label) //获取未匹配上的组件div
                rollingHeight+= tableItem ? tableItem.offsetHeight : 0
                return item
            })
        },
    },
    created() {
        this.checkAll=true
        this.changeAllCheck(true)
    }
}
</script>

<style lang="scss">
.items{
    border: 1px solid #E6E6E6;

    .tab-item{
        width: 304px;
        height: 64px;
        line-height: 24px;
        border-bottom: 1px solid #E6E6E6;
        font-size: 20px;

        .custom-control{
            margin-top: 2px;
        }
    }

    .last-item{
        border: none;
    }

    .font-700{
        font-weight: 700;
    }

    .label-item{
        color: #999;
        background-color: #F5F5F5;
    }

}
</style>
