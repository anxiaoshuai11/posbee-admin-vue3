<template>
    <div class="scopeWrap mt-1 d-flex justify-content-between" :style="{'border-left-color': colorList[Math.floor(Math.random()*colorList.length)]}">
        <div>{{ text }}</div>
        <div>
            <span>
            <b-dropdown
              variant="link"
              toggle-class="text-decoration-none"
              no-caret
            >
              <template v-slot:button-content>
                <feather-icon
                  icon="MoreVerticalIcon"
                  size="16"
                  class="text-body align-middle mr-25"
                />
              </template>
              <b-dropdown-item @click="editlBtn">
                <feather-icon
                  icon="Edit2Icon"
                  class="mr-50"
                />
                <span>Edit</span>
              </b-dropdown-item>
              <b-dropdown-item>
                <feather-icon
                  icon="TrashIcon"
                  class="mr-50"
                />
                <span>Delete</span>
              </b-dropdown-item>
            </b-dropdown>
          </span>
        </div>
    </div>
</template>
<script>
export default{
    data() {
        return {
            colorList: ['#f6a545', '#fbf070', '#6fc548'],
        };
    },
    props: {
        text: {
        type: String,
        default: ''
      }
    },
    methods:{
        editlBtn(e){
            console.log(e, "eee");
        }
    }
}

</script>
<style lang="scss" scoped>
.scopeWrap{
    height: 60px;
    line-height: 60px;
    background-color: #fff;
    border-left: 4px solid;
    padding-left: 0.8em;
    font-weight: bold;
    letter-spacing: 1px;
    font-size: 18px;
}
</style>