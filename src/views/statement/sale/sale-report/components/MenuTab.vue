<template>
    <div class="items flex-column align-content-center bg-ffffff">
        <div
            v-for="(item, index) in options"
            :key="index"
        >
            <div
                class="tab-item p-12 flex-row align-content-center justify-content-between cursor-pointer"
                :class="{
                    'last-item' : index===options.length-1,
                    'bgF5F5FA font-700' : item.type==='all' || item.type==='label'
                }"
                :key="selectArr.length"
            >
                {{$t(item.label)}}
                <el-checkbox v-if="item.type==='all'" :indeterminate="isIndeterminate" :checked="checkAll" @change="changeAllCheck"/>
                <el-checkbox v-if="item.type==='item'" :checked="selectArr.indexOf(item.id)!==-1" @change="changeCheckBox(item)" />
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        options: Array,
        default: () => []
    },
    data(){
        return{
            checkAll: false,
            selectArr: [],
            isIndeterminate: false
        }
    },
    methods:{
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
        }
    },
    watch:{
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
        width: 200px;
        height: 50px;
        line-height: 24px;
        border-bottom: 1px solid #E6E6E6;
    }

    .last-item{
        border: none;
    }

    .font-700{
        font-weight: 700;
    }
}
</style>
