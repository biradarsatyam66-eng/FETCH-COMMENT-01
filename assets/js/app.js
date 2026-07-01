const cl = console.log;


const commentform = document.getElementById('commentform');
const nameControl = document.getElementById('name');
const bodyControl = document.getElementById('body');
const emailControl = document.getElementById('email');
const postIdControl = document.getElementById('postId');
const addBtn = document.getElementById('addBtn');
const updtBtn = document.getElementById('updtBtn');
const commentContainer = document.getElementById('commentContainer');
const spinner = document.getElementById('spinner');


const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const COMMENT_URL = `${BASE_URL}/comments.json`


let commentArr = [];

function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


function createcomments(arr){
    let result = ''
    arr.forEach(c => {
        result+=`
        <div class="col-md-6 mb-3" id="${c.id}">
			<div class="card h-100">
				<div class="card-header">
					<h3>${c.name}</h3>
				</div>

				<div class="card-body">
					<p>${c.body}</p>

                    <hr>

					<h6>${c.email}</h6>
				</div>

				<div class="card-footer  d-flex justify-content-between">
                    <button onclick='onEdit(this)' class="btn btn-outline-primary btn-sm">Edit</button>
                    <button onclick='onDelete(this)' class="btn btn-outline-danger btn-sm">Delete</button>
                </div>
			</div>
		</div>
        `
    });
    commentContainer.innerHTML = result
}


function fetchcomments(){
    spinner.classList.remove('d-none')
    fetch(COMMENT_URL,{
        method: 'GET',
        body : null,
        headers:{
            'content-type': 'application/json',
            Auth:'TOKEN LS'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        for (const key in res) {
            res[key].id = key
            commentArr.unshift(res[key])
        }
        createcomments(commentArr)
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
fetchcomments();


function onCommentSubmit(eve){
    eve.preventDefault();

    let new_OBJ = {
        name: nameControl.value,
        body:bodyControl.value,
        email: emailControl.value,
        postId : postIdControl.value
    }
    
    spinner.classList.remove('d-none')

    fetch(COMMENT_URL,{
        method: 'POST',
        body: JSON.stringify(new_OBJ),
        headers: {
            'content-type': 'application/json',
            Auth: 'TOKEN LS'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        new_OBJ.id = res.name;
        singeleComCreates(new_OBJ)

        commentform.reset()
        snackbar(`New Comment  with id ${new_OBJ.id} Added successfully`,'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};


function singeleComCreates(obj){
    let col = document.createElement('div')
    col.className = "col-md-6 mb-3"
    col.id = obj.id
    col.innerHTML =`
    <div class="card h-100">
				<div class="card-header">
					<h3>${obj.name}</h3>
				</div>

				<div class="card-body">
					<p>${obj.body}</p>

                    <hr>

					<h6>${obj.email}</h6>
				</div>

				<div class="card-footer  d-flex justify-content-between">
                    <button onclick='onEdit(this)' class="btn btn-outline-primary btn-sm">Edit</button>
                    <button onclick='onDelete(this)' class="btn btn-outline-danger btn-sm">Delete</button>
                </div>
	</div>
    `
    commentContainer.prepend(col)
};

function onEdit(eve){
    let edit_id = eve.closest('.col-md-6').id
    localStorage.setItem('edit_id',edit_id)

    let edit_url = `${BASE_URL}/comments/${edit_id}.json`

    spinner.classList.remove('d-none')

    fetch(edit_url,{
        method: 'GET',
        body: null,
        headers:{
            'content-type':'application/json',
            Auth:'TOKEN LS'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        nameControl.value = res.name;
        bodyControl.value = res.body;
        postIdControl.value = res.postId;
        emailControl.value = res.email;

        commentform.scrollIntoView({
            behavior:'smooth',
            block:'start'
        })

        addBtn.classList.add('d-none');
        updtBtn.classList.remove('d-none');
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function onComUpdate(){
    let upadte_id = localStorage.getItem('edit_id')

    let update_url  = `${BASE_URL}/comments/${upadte_id}.json`

    let update_obj = {
        name: nameControl.value,
        body:bodyControl.value,
        email: emailControl.value,
        postId : postIdControl.value
    }

    spinner.classList.remove('d-none')

    fetch(update_url,{
        method: 'PATCH',
        body: JSON.stringify(update_obj),
        headers:{
            'content-type':'application/json',
            Auth:'TOKEN LS'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        let col = document.getElementById(upadte_id)
        col.querySelector('.card-header h3').innerHTML = update_obj.name
        col.querySelector('.card-body p').innerHTML = update_obj.body
        col.querySelector('.card-body h6').innerHTML = update_obj.email

        col.scrollIntoView({
            behavior: 'smooth',
            block:'center'
        })


        addBtn.classList.remove('d-none');
        updtBtn.classList.add('d-none');
        commentform.reset()
        
        localStorage.removeItem('edit_id');
        snackbar(`COmment with id${upadte_id} updated successfully...`,"success")
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function onDelete(eve){
    Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    }).then((result) => {
    if (result.isConfirmed) {
        let delete_id = eve.closest('.col-md-6').id

    let delete_url = `${BASE_URL}/comments/${delete_id}.json`

    spinner.classList.remove('d-none')

    fetch(delete_url,{
        method: 'DELETE',
        body: null,
        headers:{
            'content-type':'application/json',
            Auth: 'TOKEN LS'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        eve.closest('.col-md-6').remove()
        snackbar(`comment with id ${delete_id} is deleted successfully..`,'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
    }
});
}




commentform.addEventListener('submit',onCommentSubmit);
updtBtn.addEventListener('click', onComUpdate);